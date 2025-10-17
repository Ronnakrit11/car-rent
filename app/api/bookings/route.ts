import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const bookingData = await request.json()
    
    // Generate booking ID
    const bookingId = `BK${Date.now()}`
    
    // Create booking in database with PENDING payment status
    // Will be updated to PAID after PaySolutions confirms payment
    const booking = await prisma.booking.create({
      data: {
        bookingId,
        customerName: bookingData.customerName,
        customerSurname: bookingData.customerSurname,
        customerEmail: bookingData.customerEmail,
        customerPhone: bookingData.customerPhone,
        origin: bookingData.origin,
        destination: bookingData.destination,
        originPlace: bookingData.originPlace || null,
        destinationPlace: bookingData.destinationPlace || null,
        originFlightNumber: bookingData.originFlightNumber || null,
        destinationFlightNumber: bookingData.destinationFlightNumber || null,
        originRoomNumber: bookingData.originRoomNumber || null,
        date: bookingData.date,
        time: bookingData.time,
        carType: bookingData.carType,
        price: bookingData.price,
        paymentMethod: bookingData.paymentMethod,
        status: 'PENDING', // Will be updated to CONFIRMED after payment
        paymentStatus: 'PENDING', // Will be updated to PAID after payment
      }
    })
    
    console.log('Booking created with PENDING status:', bookingId)
    console.log('Notifications will be sent after payment confirmation')
    
    // NOTE: Email and Telegram notifications are now sent in callback handler
    // after PaySolutions confirms successful payment
    
    /* MOVED TO CALLBACK HANDLER
    // Send confirmation email
    try {
      console.log('Attempting to send confirmation email to:', booking.customerEmail)
      
      const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/send-booking-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      
      if (!emailResponse.ok) {
        const errorData = await emailResponse.text()
        console.error('Failed to send confirmation email:', emailResponse.status, errorData)
      } else {
        const successData = await emailResponse.json()
        console.log('Email sent successfully:', successData)
      }
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError)
    }
    
    // Send Telegram notification
    try {
      console.log('Attempting to send Telegram notification for booking:', booking.bookingId)
      
      const telegramResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      
      if (!telegramResponse.ok) {
        const errorData = await telegramResponse.text()
        console.error('Failed to send Telegram notification:', telegramResponse.status, errorData)
      } else {
        const successData = await telegramResponse.json()
        console.log('Telegram notification sent successfully:', successData)
      }
    } catch (telegramError) {
      console.error('Error sending Telegram notification:', telegramError)
    }
    */
    
    return NextResponse.json({ 
      success: true, 
      bookingId: booking.bookingId,
      booking 
    })
    
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const bookingId = searchParams.get('bookingId')
    
    if (bookingId) {
      // Get specific booking
      const booking = await prisma.booking.findUnique({
        where: {
          bookingId: bookingId
        },
        include: {
          driver: {
            include: {
              cars: true
            }
          }
        } as any
      })
      if (!booking) {
        return NextResponse.json(
          { error: 'Booking not found' },
          { status: 404 }
        )
      }
      return NextResponse.json(booking)
    } else {
      // Get all bookings (for dashboard)
      const bookings = await prisma.booking.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          driver: {
            include: {
              cars: true
            }
          }
        } as any
      })
      return NextResponse.json(bookings)
    }
    
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}
