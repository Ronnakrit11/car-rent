import { NextRequest, NextResponse } from 'next/server'

const TELEGRAM_BOT_TOKEN = '8228774207:AAFRMlQmunVS8SkkV7w1j_tL6SBCGWJboeo'
const TELEGRAM_CHAT_ID = '-1002727737016'

export async function POST(request: NextRequest) {
  try {
    const bookingData = await request.json()

    // Format the message
    const message = `
🚗 *การจองใหม่เข้ามาแล้ว!*

📋 *รายละเอียดการจอง:*
• Booking ID: \`${bookingData.bookingId}\`
• ลูกค้า: ${bookingData.customerName} ${bookingData.customerSurname || ''}
• เบอร์โทร: ${bookingData.customerPhone}
• อีเมล: ${bookingData.customerEmail}

🛣️ *เส้นทาง:*
• จาก: ${getOriginDisplayName(bookingData.origin)}
${bookingData.originPlace ? `• 📍 สถานที่ต้นทาง: ${bookingData.originPlace}` : ''}
${bookingData.originFlightNumber ? `• ✈️ เลขไฟลท์ต้นทาง: ${bookingData.originFlightNumber}` : ''}
${bookingData.originRoomNumber ? `• 🏨 เลขห้อง: ${bookingData.originRoomNumber}` : ''}
• ไป: ${getDestinationDisplayName(bookingData.destination)}
${bookingData.destinationPlace ? `• 📍 สถานที่ปลายทาง: ${bookingData.destinationPlace}` : ''}
${bookingData.destinationFlightNumber ? `• ✈️ เลขไฟลท์ปลายทาง: ${bookingData.destinationFlightNumber}` : ''}

📅 *วันที่และเวลา:*
• วันที่: ${bookingData.date}
• เวลา: ${bookingData.time}

🚙 *รถ:*
• ประเภท: ${getCarTypeDisplayName(bookingData.carType)}

💰 *การชำระเงิน:*
• ราคา: ${bookingData.price?.toLocaleString()} บาท
• วิธีชำระ: ${getPaymentMethodDisplayName(bookingData.paymentMethod)}
• สถานะ: ✅ ชำระเงินแล้ว

⏰ *เวลาจอง:* ${new Date().toLocaleString('th-TH')}
    `.trim()

    // Send to Telegram
    const telegramResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
      }),
    })

    if (!telegramResponse.ok) {
      const errorData = await telegramResponse.json()
      console.error('Telegram API error:', errorData)
      throw new Error('Failed to send Telegram notification')
    }

    const result = await telegramResponse.json()
    console.log('Telegram notification sent successfully:', result)

    return NextResponse.json({ success: true, message: 'Notification sent' })
  } catch (error) {
    console.error('Error sending Telegram notification:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to send notification' },
      { status: 500 }
    )
  }
}

// Helper functions for display names
function getOriginDisplayName(origin: string) {
  switch (origin) {
    case 'suvarnabhumi': return 'สุวรรณภูมิ'
    case 'donmueang': return 'ดอนเมือง'
    case 'samutprakarn-thonglor-sukhumvit': return 'สมุทรปราการ ทองหล่อ สุขุมวิท'
    default: return origin
  }
}

function getDestinationDisplayName(destination: string) {
  switch (destination) {
    case 'pattaya': return 'พัทยา'
    case 'banphe-huahin': return 'ท่าเรือบ้านเพ หัวหิน'
    case 'pattaya-jaengwattana-bangkhen-charoennakorn': return 'พัทยา แจ้งวัฒนะ บางเขน เจริญนคร'
    default: return destination
  }
}

function getCarTypeDisplayName(carType: string) {
  switch (carType) {
    case 'sedan': return 'SEDAN'
    case 'innova': return 'INNOVA'
    case 'fortuner': return 'FORTUNER'
    case 'van': return 'VAN'
    default: return carType.toUpperCase()
  }
}

function getPaymentMethodDisplayName(method: string) {
  switch (method) {
    case 'promptpay': return 'พร้อมเพย์'
    case 'card': return 'บัตรเครดิต/เดบิต'
    default: return method
  }
}
