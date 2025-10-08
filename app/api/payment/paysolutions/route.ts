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

    // Prepare payment data for PaySolutions
    // IMPORTANT: PaySolutions requires lowercase field names
    const paymentData = {
      merchantid: merchantId,
      refno: refNo,
      customeremail: customerEmail,
      productdetail: productDetail || 'Car Rental Booking',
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
