import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { bookingId: string } }
) {
  try {
    const { bookingId } = params

    console.log('📝 Confirming booking:', bookingId)

    // Update booking status to CONFIRMED and PAID
    const booking = await prisma.booking.update({
      where: { bookingId },
      data: {
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        paidAt: new Date(),
        updatedAt: new Date(),
      }
    })

    console.log(`✅ Booking ${bookingId} confirmed via thank-you page`)

    return NextResponse.json({
      success: true,
      booking
    })

  } catch (error) {
    console.error('❌ Error confirming booking:', error)
    return NextResponse.json(
      { error: 'Failed to confirm booking' },
      { status: 500 }
    )
  }
}
