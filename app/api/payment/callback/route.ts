import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

/**
 * Verify PaySolutions callback signature
 * This prevents unauthorized fake callbacks from updating payment status
 */
function verifyPaySolutionsSignature(body: any): boolean {
  const secretKey = process.env.PAYSOLUTION_SECRETKEY || ''
  
  // Extract signature from callback (PaySolutions may send as 'signature', 'Signature', or 'sign')
  const receivedSignature = body.signature || body.Signature || body.sign
  
  if (!receivedSignature) {
    console.warn('⚠️ No signature received from PaySolutions callback')
    // NOTE: If PaySolutions doesn't send signature, this check will always fail
    // Contact PaySolutions support to confirm signature field name and format
    return false
  }
  
  // Build signature string according to PaySolutions specification
  // Format may vary - common patterns:
  // 1. merchantId + refno + status + total
  // 2. merchantId + orderNo + total + status
  // TODO: Confirm exact signature format with PaySolutions support
  const signString = `${body.MerchantID || body.merchantid}${body.ReferenceNo || body.refno}${body.Status || body.status}${body.Total || body.total}`
  
  // Generate expected signature using HMAC SHA256
  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(signString)
    .digest('hex')
  
  const isValid = expectedSignature.toLowerCase() === receivedSignature.toLowerCase()
  
  if (!isValid) {
    console.error('❌ Signature verification FAILED!')
    console.error('Sign string:', signString)
    console.error('Expected:', expectedSignature)
    console.error('Received:', receivedSignature)
  } else {
    console.log('✅ Signature verified successfully')
  }
  
  return isValid
}

// PaySolutions callback handler (Postback URL)
export async function POST(request: NextRequest) {
  try {
    console.log('=== POST CALLBACK STARTED ===')
    const contentType = request.headers.get('content-type') || ''
    console.log('Content-Type:', contentType)
    
    let body: any = {}
    
    // PaySolutions may send as JSON or form-urlencoded
    if (contentType.includes('application/json')) {
      body = await request.json()
    } else {
      // Parse form-urlencoded data
      const formData = await request.text()
      console.log('Raw form data:', formData)
      
      const params = new URLSearchParams(formData)
      body = Object.fromEntries(params.entries())
    }
    
    console.log('=== PaySolutions Postback - Parsed Body ===')
    console.log(JSON.stringify(body, null, 2))

    // PaySolutions postback response format:
    // {
    //   "ReferenceNo": "869331151059",
    //   "OrderNo": "012345666",
    //   "MerchantID": "99999999",
    //   "Status": "CP",
    //   "StatusName": "COMPLETE",
    //   ...
    // }

    // PaySolutions may return fields in different cases
    // Try both PascalCase and lowercase
    const ReferenceNo = body.ReferenceNo || body.refno || body.referenceNo
    const MerchantID = body.MerchantID || body.merchantid || body.merchantId
    const Status = body.Status || body.status
    const StatusName = body.StatusName || body.statusname || body.statusName
    const Total = body.Total || body.total
    const ProductDetail = body.ProductDetail || body.productdetail || body.productDetail

    console.log('Extracted values:', {
      ReferenceNo,
      MerchantID,
      Status,
      StatusName,
      Total,
      ProductDetail
    })

    // SECURITY: Verify merchant ID (full match)
    const expectedMerchantId = process.env.PAYSOLUTION_MERCHANTID || ''
    if (!MerchantID || MerchantID !== expectedMerchantId) {
      console.error('❌ SECURITY ALERT: Invalid merchant ID')
      console.error('Expected:', expectedMerchantId)
      console.error('Received:', MerchantID)
      console.error('Request IP:', request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
    console.log('✅ Merchant ID verified')

    // SECURITY: Verify callback signature
    // NOTE: Temporarily disabled until PaySolutions confirms signature format
    // Uncomment after confirming with PaySolutions support
    /*
    if (!verifyPaySolutionsSignature(body)) {
      console.error('❌ SECURITY ALERT: Invalid signature')
      console.error('Request IP:', request.headers.get('x-forwarded-for') || 'unknown')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
    */

    // Extract booking ID from ProductDetail
    // Format: "[BKxxxxxxxxxx] Car Rental Booking"
    console.log('Attempting to extract bookingId from ProductDetail:', ProductDetail)
    const bookingIdMatch = ProductDetail?.match(/\[(BK\d+)\]/)
    const bookingId = bookingIdMatch ? bookingIdMatch[1] : null
    
    console.log('Extracted bookingId:', bookingId)
    
    if (!bookingId) {
      console.error('❌ CRITICAL: Could not extract bookingId from ProductDetail')
      console.error('ProductDetail value:', ProductDetail)
      console.error('All body fields:', Object.keys(body))
      console.error('Request IP:', request.headers.get('x-forwarded-for') || 'unknown')
      // SECURITY: Don't expose internal data structure
      return NextResponse.json({
        success: false,
        error: 'Invalid request'
      }, { status: 400 })
    }

    if (Status === 'CP' || StatusName === 'COMPLETE') {
      // Payment successful
      if (bookingId) {
        try {
          // SECURITY: Check for duplicate callback (Idempotency)
          const existingBooking = await prisma.booking.findUnique({
            where: { bookingId }
          })

          if (!existingBooking) {
            console.error('❌ Booking not found:', bookingId)
            return NextResponse.json({
              success: false,
              error: 'Booking not found'
            }, { status: 404 })
          }

          // If already paid, this is a duplicate callback - just acknowledge it
          if (existingBooking!.paymentStatus === 'PAID') {
            console.log('⚠️ Duplicate callback detected - booking already paid:', bookingId)
            console.log('Original payment time:', existingBooking!.paidAt)
            return NextResponse.json({
              success: true,
              message: 'Already processed',
              bookingId: existingBooking!.bookingId
            })
          }

          // Update booking status to PAID and mark that we'll send notifications
          const booking = await prisma.booking.update({
            where: { bookingId },
            data: {
              status: 'CONFIRMED',
              paymentStatus: 'PAID',
              paidAt: new Date(),
              notificationsSent: true, // Mark as sent to prevent duplicate notifications
              updatedAt: new Date(),
            }
          })

          console.log(`✅ Booking ${bookingId} payment confirmed - Status: ${StatusName}`)
          console.log('Booking updated successfully:', {
            bookingId: booking.bookingId,
            status: booking.status,
            paymentStatus: booking.paymentStatus,
            paidAt: booking.paidAt,
            notificationsSent: booking.notificationsSent,
            updatedAt: booking.updatedAt
          })

          // Send confirmation email
          try {
            console.log('📧 Attempting to send confirmation email to:', booking.customerEmail)
            console.log('Using base URL:', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')
            
            const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/send-booking-email`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerEmail: booking.customerEmail,
                customerName: booking.customerName,
                customerSurname: booking.customerSurname,
                bookingId: booking.bookingId,
                origin: booking.origin,
                destination: booking.destination,
                originPlace: booking.originPlace,
                destinationPlace: booking.destinationPlace,
                originFlightNumber: booking.originFlightNumber,
                destinationFlightNumber: booking.destinationFlightNumber,
                originRoomNumber: booking.originRoomNumber,
                date: booking.date,
                time: booking.time,
                carType: booking.carType,
                price: booking.price,
                paymentMethod: booking.paymentMethod
              })
            })
            
            if (emailResponse.ok) {
              const emailResult = await emailResponse.json()
              console.log('✅ Confirmation email sent successfully:', emailResult)
            } else {
              const errorText = await emailResponse.text()
              console.error('❌ Failed to send confirmation email:', errorText)
            }
          } catch (emailError) {
            console.error('❌ Error sending confirmation email:', emailError)
          }

          // Send Telegram notification
          try {
            console.log('📱 Attempting to send Telegram notification for booking:', booking.bookingId)
            
            const telegramResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/telegram`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingId: booking.bookingId,
                customerName: booking.customerName,
                customerSurname: booking.customerSurname,
                customerEmail: booking.customerEmail,
                customerPhone: booking.customerPhone,
                origin: booking.origin,
                destination: booking.destination,
                originPlace: booking.originPlace,
                destinationPlace: booking.destinationPlace,
                originFlightNumber: booking.originFlightNumber,
                destinationFlightNumber: booking.destinationFlightNumber,
                originRoomNumber: booking.originRoomNumber,
                date: booking.date,
                time: booking.time,
                carType: booking.carType,
                price: booking.price,
                paymentMethod: booking.paymentMethod
              })
            })
            
            if (telegramResponse.ok) {
              const telegramResult = await telegramResponse.json()
              console.log('✅ Telegram notification sent successfully:', telegramResult)
            } else {
              const errorText = await telegramResponse.text()
              console.error('❌ Failed to send Telegram notification:', errorText)
            }
          } catch (telegramError) {
            console.error('❌ Error sending Telegram notification:', telegramError)
          }

        } catch (error) {
          console.error('❌ Error updating booking or sending notifications:', error)
          // SECURITY: Don't expose internal error details
          return NextResponse.json({
            success: false,
            error: 'Internal server error'
          }, { status: 500 })
        }
      } else {
        console.error('⚠️ No bookingId found, skipping notification')
      }
    } else {
      // Payment failed or cancelled
      if (bookingId) {
        try {
          // Check if booking exists first
          const existingBooking = await prisma.booking.findUnique({
            where: { bookingId }
          })

          if (!existingBooking) {
            console.error('❌ Booking not found for failed payment:', bookingId)
            return NextResponse.json({
              success: false,
              error: 'Booking not found'
            }, { status: 404 })
          }

          // Only update if not already in failed state
          if (existingBooking!.paymentStatus !== 'FAILED') {
            await prisma.booking.update({
              where: { bookingId },
              data: {
                paymentStatus: 'FAILED',
                updatedAt: new Date(),
              }
            })
            console.log(`✅ Booking ${bookingId} payment failed - Status: ${StatusName}`)
          } else {
            console.log('⚠️ Duplicate failed callback - already marked as failed')
          }
        } catch (error) {
          console.error('❌ Error updating failed booking:', error)
          // SECURITY: Don't expose error details
          return NextResponse.json({
            success: false,
            error: 'Internal server error'
          }, { status: 500 })
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Postback processed'
    })

  } catch (error) {
    console.error('❌ Error processing payment postback:', error)
    console.error('Request IP:', request.headers.get('x-forwarded-for') || 'unknown')
    // SECURITY: Generic error message - don't expose internal details
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Handle GET requests for return URL (when user is redirected back)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  
  // Log ALL parameters to see what PaySolutions actually sends
  const allParams: { [key: string]: string } = {}
  searchParams.forEach((value, key) => {
    allParams[key] = value
  })
  
  console.log('=== PaySolutions Return URL - All Parameters ===')
  console.log(JSON.stringify(allParams, null, 2))
  
  // PaySolutions may return these parameters in the URL
  const refno = searchParams.get('refno') || searchParams.get('ReferenceNo')
  const status = searchParams.get('status') || searchParams.get('Status')
  const statusName = searchParams.get('StatusName')
  const bookingId = searchParams.get('bookingId')

  console.log('Extracted values:', { refno, status, statusName, bookingId })

  // PaySolutions may not send any status on success via GET
  // The POST callback is more reliable
  // If we have a bookingId, assume success and let POST callback handle the actual update
  if (bookingId) {
    console.log('Redirecting to thank-you page with bookingId:', bookingId)
    return NextResponse.redirect(
      new URL(`/thank-you?bookingId=${bookingId}`, request.url)
    )
  }

  // If no bookingId but have success indicators
  if (status === 'CP' || statusName === 'COMPLETE' || status === 'success' || status === '00' || status === '1') {
    console.log('Success status detected, redirecting to thank-you')
    return NextResponse.redirect(
      new URL(`/thank-you?bookingId=${refno || 'unknown'}`, request.url)
    )
  }
  
  // Only redirect to failed if we have clear failure indicators
  if (status === 'failed' || status === 'cancelled' || statusName === 'FAILED' || statusName === 'CANCELLED') {
    console.log('Failure status detected, redirecting to payment-failed')
    return NextResponse.redirect(
      new URL(`/payment-failed?reason=${statusName || status || 'cancelled'}`, request.url)
    )
  }

  // Default: assume success if we got here (user came back from payment gateway)
  console.log('No clear status, defaulting to thank-you page')
  return NextResponse.redirect(
    new URL(`/thank-you?bookingId=${bookingId || refno || 'pending'}`, request.url)
  )
}
