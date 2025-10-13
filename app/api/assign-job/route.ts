import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST - จ่ายงานให้คนขับ
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, driverId } = body;

    if (!bookingId || !driverId) {
      return NextResponse.json(
        { error: 'Booking ID and Driver ID are required' },
        { status: 400 }
      );
    }

    // ตรวจสอบว่า booking นี้มีอยู่จริง
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // ตรวจสอบว่า driver นี้มีอยู่จริงและได้รับการอนุมัติ
    const driver = await prisma.driverApplication.findUnique({
      where: { id: driverId }
    });

    if (!driver || driver.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Driver not found or not approved' },
        { status: 404 }
      );
    }

    // อัพเดต booking status และ driverId
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CONFIRMED',
        driverId: driverId
      } as any,
      include: {
        driver: {
          include: {
            cars: true
          }
        }
      } as any
    });

    return NextResponse.json({
      message: 'Job assigned successfully',
      booking: updatedBooking,
      driver: {
        id: driver.id,
        name: `${driver.firstName} ${driver.lastName}`,
        phone: driver.phone
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Assign job error:', error);
    return NextResponse.json(
      { error: 'Failed to assign job' },
      { status: 500 }
    );
  }
}
