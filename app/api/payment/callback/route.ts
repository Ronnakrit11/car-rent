import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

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

    // Verify merchant ID (last 5 digits)
    const lastFiveDigits = process.env.PAYSOLUTION_MERCHANTID?.slice(-5) || ''
    if (MerchantID && !MerchantID.endsWith(lastFiveDigits)) {
      console.error('Invalid merchant ID:', MerchantID)
      return NextResponse.json(
        { error: 'Invalid merchant ID' },
        { status: 400 }
      )
    }

    // Extract booking ID from ProductDetail
    // Format: "[BKxxxxxxxxxx] Car Rental Booking"
    console.log('Attempting to extract bookingId from ProductDetail:', ProductDetail)
    const bookingIdMatch = ProductDetail?.match(/\[(BK\d+)\]/)
    const bookingId = bookingIdMatch ? bookingIdMatch[1] : null
    
    console.log('Extracted bookingId:', bookingId)
    
    if (!bookingId) {
      console.error('CRITICAL: Could not extract bookingId from ProductDetail')
      console.error('ProductDetail value:', ProductDetail)
      console.error('All body fields:', Object.keys(body))
      return NextResponse.json({
        success: false,
        error: 'Could not extract bookingId',
        productDetail: ProductDetail,
        receivedFields: Object.keys(body)
      })
    }

    if (Status === 'CP' || StatusName === 'COMPLETE') {
      // Payment successful
      if (bookingId) {
        try {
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
            customerEmail: booking.customerEmail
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
        }
      } else {
        console.error('⚠️ No bookingId found, skipping notification')
      }
    } else {
      // Payment failed or cancelled
      if (bookingId) {
        try {
          await prisma.booking.update({
            where: { bookingId },
            data: {
              paymentStatus: 'FAILED',
              updatedAt: new Date(),
            }
          })
          
          console.log(`Booking ${bookingId} payment failed - Status: ${StatusName}`)
        } catch (error) {
          console.error('Error updating booking:', error)
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Postback processed'
    })

  } catch (error) {
    console.error('Error processing payment postback:', error)
    return NextResponse.json(
      { error: 'Failed to process postback' },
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
