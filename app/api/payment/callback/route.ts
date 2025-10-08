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
          await prisma.booking.update({
            where: { bookingId },
            data: {
              paymentStatus: 'PAID',
              paidAt: new Date(),
              updatedAt: new Date(),
            }
          })

          console.log(`Booking ${bookingId} payment confirmed - Status: ${StatusName}`)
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
  
  // PaySolutions may return these parameters in the URL
  const refno = searchParams.get('refno') || searchParams.get('ReferenceNo')
  const status = searchParams.get('status') || searchParams.get('Status')
  const statusName = searchParams.get('StatusName')

  console.log('Payment return:', { refno, status, statusName })

  // Get bookingId from our custom returnurl parameter
  const bookingId = searchParams.get('bookingId')

  // Check if payment was successful
  // Status: 'CP' = Complete, StatusName: 'COMPLETE'
  if (status === 'CP' || statusName === 'COMPLETE' || status === 'success' || status === '00') {
    return NextResponse.redirect(
      new URL(`/thank-you?bookingId=${bookingId}`, request.url)
    )
  } else {
    return NextResponse.redirect(
      new URL(`/payment-failed?reason=${statusName || status || 'cancelled'}`, request.url)
    )
  }
}
