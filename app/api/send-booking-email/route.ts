import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

// Ensure this route runs on Node.js runtime (required for Nodemailer)
export const runtime = 'nodejs'

// Helper functions for display names
const getOriginDisplayName = (origin: string) => {
  switch (origin) {
    case 'suvarnabhumi': return 'สุวรรณภูมิ'
    case 'donmueang': return 'ดอนเมือง'
    case 'samutprakarn-thonglor-sukhumvit': return 'สมุทรปราการ ทองหล่อ สุขุมวิท'
    default: return origin
  }
}

const getDestinationDisplayName = (destination: string) => {
  switch (destination) {
    case 'pattaya': return 'พัทยา'
    case 'banphe-huahin': return 'ท่าเรือบ้านเพ หัวหิน'
    case 'pattaya-jaengwattana-bangkhen-charoennakorn': return 'พัทยา แจ้งวัฒนะ บางเขน เจริญนคร'
    default: return destination
  }
}

const getCarTypeDisplayName = (carType: string) => {
  switch (carType) {
    case 'sedan': return 'SEDAN'
    case 'innova': return 'INNOVA'
    case 'fortuner': return 'FORTUNER'
    case 'van': return 'VAN'
    default: return carType.toUpperCase()
  }
}

const getPaymentMethodDisplayName = (method: string) => {
  switch (method) {
    case 'promptpay': return 'พร้อมเพย์'
    case 'card': return 'บัตรเครดิต/เดบิต'
    default: return method
  }
}

// HTML escape function to prevent XSS
function escapeHtml(text: string): string {
  if (!text) return '';
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

// Email template function
function generateBookingEmailHTML(bookingData: any) {
  const {
    bookingId,
    customerEmail,
    customerName,
    customerSurname,
    origin,
    destination,
    originPlace,
    destinationPlace,
    originFlightNumber,
    destinationFlightNumber,
    originRoomNumber,
    carType,
    date,
    time,
    price,
    paymentMethod
  } = bookingData

  return `
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>ยืนยันการจอง - ${bookingId}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f5f5f5;
        }
        .container {
          background-color: white;
          border-radius: 10px;
          padding: 30px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #4CAF50;
        }
        .success-icon {
          font-size: 48px;
          margin-bottom: 10px;
        }
        .booking-id {
          background-color: #4CAF50;
          color: white;
          padding: 10px 20px;
          border-radius: 5px;
          font-size: 18px;
          font-weight: bold;
          display: inline-block;
          margin: 10px 0;
        }
        .section {
          margin: 25px 0;
          padding: 20px;
          background-color: #f9f9f9;
          border-radius: 8px;
          border-left: 4px solid #4CAF50;
        }
        .section h3 {
          margin-top: 0;
          color: #2E7D32;
          font-size: 18px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin: 8px 0;
          padding: 5px 0;
        }
        .detail-label {
          font-weight: bold;
          color: #555;
        }
        .detail-value {
          color: #333;
        }
        .car-details {
          background-color: #e8f5e8;
          padding: 15px;
          border-radius: 5px;
          margin: 10px 0;
        }
        .price-summary {
          background-color: #fff3e0;
          border: 2px solid #ff9800;
        }
        .total-price {
          font-size: 24px;
          font-weight: bold;
          color: #4CAF50;
          text-align: center;
          margin: 15px 0;
        }
        .next-steps {
          background-color: #e3f2fd;
          border-left-color: #2196F3;
        }
        .step {
          margin: 10px 0;
          padding: 8px 0;
        }
        .step-number {
          background-color: #2196F3;
          color: white;
          border-radius: 50%;
          width: 25px;
          height: 25px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-right: 10px;
          font-weight: bold;
        }
        .important-notes {
          background-color: #fff3e0;
          border-left-color: #ff9800;
          margin-top: 30px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 14px;
        }
        .contact-info {
          background-color: #f0f0f0;
          padding: 15px;
          border-radius: 5px;
          margin: 15px 0;
        }
        @media (max-width: 600px) {
          body {
            padding: 10px;
          }
          .container {
            padding: 20px;
          }
          .detail-row {
            flex-direction: column;
          }
          .detail-label {
            margin-bottom: 5px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✅</div>
          <h1 style="color: #4CAF50; margin: 0;">ยืนยันการจองสำเร็จ!</h1>
          <p style="margin: 10px 0; color: #666;">ขอบคุณสำหรับการจองรถกับเรา</p>
          <div class="booking-id">รหัสการจอง: ${escapeHtml(bookingId)}</div>
        </div>

        <div class="section">
          <h3>🚗 รายละเอียดการเดินทาง</h3>
          <div class="detail-row">
            <span class="detail-label">เส้นทาง:</span>
            <span class="detail-value">${escapeHtml(getOriginDisplayName(origin))} → ${escapeHtml(getDestinationDisplayName(destination))}</span>
          </div>
          ${originPlace ? `
          <div class="detail-row">
            <span class="detail-label">📍 สถานที่ต้นทาง:</span>
            <span class="detail-value">${escapeHtml(originPlace)}</span>
          </div>
          ` : ''}
          ${destinationPlace ? `
          <div class="detail-row">
            <span class="detail-label">📍 สถานที่ปลายทาง:</span>
            <span class="detail-value">${escapeHtml(destinationPlace)}</span>
          </div>
          ` : ''}
          ${originFlightNumber ? `
          <div class="detail-row">
            <span class="detail-label">✈️ เลขไฟลท์ต้นทาง:</span>
            <span class="detail-value">${escapeHtml(originFlightNumber)}</span>
          </div>
          ` : ''}
          ${destinationFlightNumber ? `
          <div class="detail-row">
            <span class="detail-label">✈️ เลขไฟลท์ปลายทาง:</span>
            <span class="detail-value">${escapeHtml(destinationFlightNumber)}</span>
          </div>
          ` : ''}
          ${originRoomNumber ? `
          <div class="detail-row">
            <span class="detail-label">🏨 เลขห้อง:</span>
            <span class="detail-value">${escapeHtml(originRoomNumber)}</span>
          </div>
          ` : ''}
          <div class="detail-row">
            <span class="detail-label">วันที่เดินทาง:</span>
            <span class="detail-value">${escapeHtml(date)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">เวลารับ:</span>
            <span class="detail-value">${escapeHtml(time)}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">ชื่อผู้จอง:</span>
            <span class="detail-value">${escapeHtml(customerName)} ${escapeHtml(customerSurname)}</span>
          </div>
        </div>

        <div class="section">
          <h3>🚙 รถที่จอง</h3>
          <div class="detail-row">
            <span class="detail-label">ประเภทรถ:</span>
            <span class="detail-value">${escapeHtml(getCarTypeDisplayName(carType))}</span>
          </div>
        </div>

        <div class="section price-summary">
          <h3>💰 สรุปการชำระเงิน</h3>
          <div class="total-price">รวมทั้งสิ้น: ฿${price.toLocaleString()}</div>
          <div class="detail-row">
            <span class="detail-label">วิธีชำระเงิน:</span>
            <span class="detail-value">${escapeHtml(getPaymentMethodDisplayName(paymentMethod))}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">สถานะ:</span>
            <span class="detail-value">ชำระเงินเรียบร้อยแล้ว</span>
          </div>
        </div>

        <div class="section next-steps">
          <h3>📋 ขั้นตอนต่อไป</h3>
          <div class="step">
            <span class="step-number">1</span>
            <strong>รอการยืนยันจากทีมงาน</strong> - ภายใน 30 นาที
          </div>
          <div class="step">
            <span class="step-number">2</span>
            <strong>ได้รับ EMAIL ยืนยัน</strong> - พร้อมรายละเอียดคนขับ
          </div>
          <div class="step">
            <span class="step-number">3</span>
            <strong>เตรียมตัวเดินทาง</strong> - ตามวันเวลาที่จอง
          </div>
        </div>

        <div class="contact-info">
          <h4 style="margin-top: 0;">📞 ติดต่อเรา</h4>
          <p style="margin: 5px 0;"><strong>โทรศัพท์:</strong> 096-254-6241</p>
          <p style="margin: 5px 0;"><strong>อีเมล:</strong> goodtriptaxiservice@gmail.com</p>
          <p style="margin: 5px 0;"><strong>เวลาทำการ:</strong> 24 ชั่วโมง ทุกวัน</p>
        </div>

        <div class="section important-notes">
          <h3>⚠️ ข้อมูลสำคัญ</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>กรุณามาถึงจุดรับก่อนเวลา 15 นาที</li>
            <li>ยกเลิกฟรี 24 ชั่วโมงก่อนเดินทาง</li>
            <li>ติดต่อทีมงานหากมีการเปลี่ยนแปลง</li>
            <li>เก็บรหัสการจองไว้สำหรับการติดต่อ</li>
          </ul>
        </div>

        <div class="footer">
          <p>ขอบคุณที่เลือกใช้บริการของเรา</p>
          <p style="font-size: 12px; color: #999;">
            อีเมลนี้ส่งโดยอัตโนมัติ กรุณาอย่าตอบกลับ<br>
            หากมีคำถาม กรุณาติดต่อทีมงานตามช่องทางด้านบน
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

export async function POST(request: NextRequest) {
  try {
    const bookingData = await request.json()

    // Validate required fields
    if (!bookingData.customerEmail || !bookingData.bookingId) {
      return NextResponse.json(
        { error: 'Missing required fields: customerEmail or bookingId' },
        { status: 400 }
      )
    }

    // Sanitize environment variables (strip quotes/whitespace)
    const rawUser = process.env.SMTP_MAIL || ''
    const rawPass = process.env.SMTP_PASSWORD || ''
    const smtpUser = rawUser.trim().replace(/^['"]|['"]$/g, '')
    const smtpPass = rawPass.trim().replace(/^['"]|['"]$/g, '')

    // Basic validation
    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          error: 'SMTP credentials are missing',
          details: 'Please set SMTP_MAIL and SMTP_PASSWORD in your .env (use Gmail App Password)'
        },
        { status: 500 }
      )
    }

    const enableDebug = process.env.EMAIL_DEBUG === '1' || process.env.EMAIL_DEBUG === 'true'

    // Create transporter matching your working Express setup
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      service: process.env.SMTP_SERVICE,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      logger: enableDebug,
      debug: enableDebug,
    })

    // Email options
    const mailOptions = {
      from: smtpUser, // Match your Express setup exactly
      to: bookingData.customerEmail,
      subject: `ยืนยันการจอง - ${bookingData.bookingId}`,
      html: generateBookingEmailHTML(bookingData),
      text: `
        ยืนยันการจองสำเร็จ!
        
        รหัสการจอง: ${bookingData.bookingId}
        เส้นทาง: ${getOriginDisplayName(bookingData.origin)} → ${getDestinationDisplayName(bookingData.destination)}
        วันที่: ${bookingData.date}
        เวลา: ${bookingData.time}
        ประเภทรถ: ${getCarTypeDisplayName(bookingData.carType)}
        ยอดรวม: ฿${bookingData.price.toLocaleString()}
        วิธีชำระเงิน: ${getPaymentMethodDisplayName(bookingData.paymentMethod)}
        
        ขอบคุณสำหรับการจองกับเรา!
        ติดต่อ: 096-254-6241
      `
    }

    // Send email
    const info = await transporter.sendMail(mailOptions)

    console.log('Email sent successfully:', info.messageId)

    return NextResponse.json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId
    })

  } catch (error: any) {
    console.error('Error sending email:', error)
    
    // Provide specific error messages for common Gmail issues
    let errorMessage = 'Failed to send email'
    let troubleshooting = ''
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Gmail authentication failed'
      troubleshooting = 'Please ensure you are using an App Password, not your regular Gmail password. Enable 2FA and generate an App Password from https://myaccount.google.com/apppasswords'
    } else if (error.code === 'ECONNECTION') {
      errorMessage = 'Connection to Gmail failed'
      troubleshooting = 'Check your internet connection and Gmail SMTP settings'
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        code: error.code || 'UNKNOWN',
        details: error.message || 'Unknown error',
        troubleshooting
      },
      { status: 500 }
    )
  }
}
