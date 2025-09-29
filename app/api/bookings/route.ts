import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { BookingStatus, PaymentStatus } from '@prisma/client'

// GET /api/bookings - Get all bookings
export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        route: true,
        vehicle: true,
        car: true,
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(bookings)
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}

// POST /api/bookings - Create a new booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const {
      customerName,
      customerEmail,
      customerPhone,
      routeId,
      vehicleId,
      carId,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      flightNumber,
      passengers,
      pickupLocation,
      dropoffLocation,
      pickupNotes,
      dropoffNotes,
      basePrice,
      vehicleUpgrade,
      expresswayFee,
      totalPrice,
      paymentMethod,
      specialRequests,
      language = 'th',
    } = body

    // Generate booking number
    const bookingNumber = `BK${Date.now()}`

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        customerName,
        customerEmail,
        customerPhone,
        routeId,
        vehicleId,
        carId,
        pickupDate: new Date(pickupDate),
        pickupTime,
        returnDate: returnDate ? new Date(returnDate) : null,
        returnTime,
        flightNumber,
        passengers: parseInt(passengers) || 1,
        pickupLocation,
        dropoffLocation,
        pickupNotes,
        dropoffNotes,
        basePrice: parseInt(basePrice),
        vehicleUpgrade: parseInt(vehicleUpgrade) || 0,
        expresswayFee: parseInt(expresswayFee) || 0,
        totalPrice: parseInt(totalPrice),
        paymentMethod,
        specialRequests,
        language,
        status: BookingStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
      },
      include: {
        route: true,
        vehicle: true,
        car: true,
      },
    })

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}
