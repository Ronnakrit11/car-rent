import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PaySolutions callback handler (Postback URL)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Payment postback received:', body)

    // PaySolutions postback response format:
    // {
    //   "ReferenceNo": "869331151059",
    //   "OrderNo": "012345666",
    //   "MerchantID": "99999999",
    //   "Status": "CP",
    //   "StatusName": "COMPLETE",
    //   ...
    // }

    const {
      ReferenceNo,
      MerchantID,
      Status,
      StatusName,
      Total,
      ProductDetail,
    } = body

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
    const bookingIdMatch = ProductDetail?.match(/\[(BK\d+)\]/)
    const bookingId = bookingIdMatch ? bookingIdMatch[1] : null
    
    console.log('Extracted bookingId:', bookingId, 'from ProductDetail:', ProductDetail)

    if (Status === 'CP' || StatusName === 'COMPLETE') {
      // Payment successful
      if (bookingId) {
        try {
          // Update booking status to PAID
          const booking = await prisma.booking.update({
            where: { bookingId },
            data: {
              status: 'CONFIRMED',
              paymentStatus: 'PAID',
              paidAt: new Date(),
              updatedAt: new Date(),
            }
          })

          console.log(`Booking ${bookingId} payment confirmed - Status: ${StatusName}`)

          // Send confirmation email
          try {
            console.log('Sending confirmation email to:', booking.customerEmail)
            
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
              console.log('Confirmation email sent successfully')
            } else {
              console.error('Failed to send confirmation email:', await emailResponse.text())
            }
          } catch (emailError) {
            console.error('Error sending confirmation email:', emailError)
          }

          // Send Telegram notification
          try {
            console.log('Sending Telegram notification for booking:', booking.bookingId)
            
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
              console.log('Telegram notification sent successfully')
            } else {
              console.error('Failed to send Telegram notification:', await telegramResponse.text())
            }
          } catch (telegramError) {
            console.error('Error sending Telegram notification:', telegramError)
          }

        } catch (error) {
          console.error('Error updating booking:', error)
        }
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
