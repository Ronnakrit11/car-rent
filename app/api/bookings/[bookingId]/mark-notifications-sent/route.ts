import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { bookingId: string } }
) {
  try {
    const bookingId = params.bookingId

    // Update booking to mark notifications as sent
    const booking = await prisma.booking.update({
      where: { bookingId },
      data: {
        notificationsSent: true
      }
    })

    console.log(`✅ Marked notifications as sent for booking ${bookingId}`)

    return NextResponse.json({
      success: true,
      bookingId: booking.bookingId,
      notificationsSent: booking.notificationsSent
    })
  } catch (error) {
    console.error('Error marking notifications as sent:', error)
    return NextResponse.json(
      { error: 'Failed to mark notifications as sent' },
      { status: 500 }
    )
  }
}
