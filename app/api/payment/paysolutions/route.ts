import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const {
      bookingId,
      refNo,
      customerEmail,
      productDetail,
      total,
      customerName,
      paymentChannel
    } = body

    // Validate required fields
    if (!refNo || !customerEmail || !total) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const merchantId = process.env.PAYSOLUTION_MERCHANTID || ''
    const apiKey = process.env.PAYSOLUTION_APIKEY || ''
    const secretKey = process.env.PAYSOLUTION_SECRETKEY || ''

    if (!merchantId || !apiKey || !secretKey) {
      return NextResponse.json(
        { error: 'PaySolutions credentials not configured' },
        { status: 500 }
      )
    }

    // Generate unique refno for this transaction (max 12 chars)
    // Since bookingId is too long (15-16 chars), we use timestamp + random
    const timestamp = Date.now().toString().slice(-10) // Last 10 digits
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0') // 2 random digits
    const uniqueRefNo = `${timestamp}${random}` // Total: 12 characters
    
    // Prepare payment data for PaySolutions
    // IMPORTANT: PaySolutions requires lowercase field names
    const paymentData = {
      merchantid: merchantId,
      refno: uniqueRefNo, // Unique 12-char reference number
      customeremail: customerEmail,
      // Store bookingId in product detail so we can track it on callback
      productdetail: `[${bookingId}] ${productDetail || 'Car Rental Booking'}`,
      total: parseFloat(total).toString(),
      lang: 'TH', // Language: TH or EN
      cc: '00', // Currency: 00 = Baht
      channel: 'full', // Payment channel - let user choose all payment methods at gateway
    }

    // Return payment data for form submission
    return NextResponse.json({
      success: true,
      paymentUrl: 'https://payments.paysolutions.asia/payment',
      paymentData,
      bookingId, // Return bookingId separately for frontend to track
      uniqueRefNo, // Return unique refno for logging
      message: 'Payment data prepared successfully'
    })

  } catch (error) {
    console.error('Error preparing payment:', error)
    return NextResponse.json(
      { error: 'Failed to prepare payment' },
      { status: 500 }
    )
  }
}
