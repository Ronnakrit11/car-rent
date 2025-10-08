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

    // Prepare payment data
    const paymentData = {
      merchantId,
      refNo,
      customerEmail,
      productDetail: productDetail || 'Car Rental Booking',
      total: parseFloat(total),
      // cc: payment channel code
      // 00 = Let user choose at payment gateway
      // Other codes for specific channels
      cc: paymentChannel || '00',
      // Optional: Add custom fields
      customField1: bookingId || '',
      customField2: customerName || '',
    }

    // Return payment data for form submission
    return NextResponse.json({
      success: true,
      paymentUrl: 'https://www.thaiepay.com/epaylink/payment.aspx',
      paymentData,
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
