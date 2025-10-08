import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PaySolutions callback handler
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Payment callback received:', body)

    // PaySolutions returns these parameters
    const {
      refno,
      merchantid,
      status,
      total,
      customField1, // bookingId
      customField2, // customerName
    } = body

    // Verify merchant ID
    if (merchantid !== process.env.PAYSOLUTION_MERCHANTID) {
      return NextResponse.json(
        { error: 'Invalid merchant ID' },
        { status: 400 }
      )
    }

    // Update booking status based on payment result
    if (status === '00' || status === 'success') {
      // Payment successful
      const bookingId = customField1

      if (bookingId) {
        try {
          await prisma.booking.update({
            where: { bookingId },
            data: {
              paymentStatus: 'PAID',
              paidAt: new Date(),
              updatedAt: new Date(),
            }
          })

          console.log(`Booking ${bookingId} payment confirmed`)
        } catch (error) {
          console.error('Error updating booking:', error)
        }
      }
    } else {
      // Payment failed
      const bookingId = customField1
      
      if (bookingId) {
        try {
          await prisma.booking.update({
            where: { bookingId },
            data: {
              paymentStatus: 'FAILED',
              updatedAt: new Date(),
            }
          })
          
          console.log(`Booking ${bookingId} payment failed`)
        } catch (error) {
          console.error('Error updating booking:', error)
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Callback processed'
    })

  } catch (error) {
    console.error('Error processing payment callback:', error)
    return NextResponse.json(
      { error: 'Failed to process callback' },
      { status: 500 }
    )
  }
}

// Handle GET requests for return URL (when user is redirected back)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const refno = searchParams.get('refno')
  const status = searchParams.get('status')
  const bookingId = searchParams.get('customField1')

  console.log('Payment return:', { refno, status, bookingId })

  // Redirect to thank you page or error page based on status
  if (status === '00' || status === 'success') {
    return NextResponse.redirect(
      new URL(`/thank-you?bookingId=${bookingId || refno}`, request.url)
    )
  } else {
    return NextResponse.redirect(
      new URL(`/payment-failed?reason=${status}`, request.url)
    )
  }
}
