# Payment Callback Debug Guide

## ปัญหา: ไม่ได้รับ Email และ Telegram หลังชำระเงินสำเร็จ

## สาเหตุที่เป็นไปได้

### 1. PaySolutions ไม่ได้ส่ง POST Callback (Postback)
**อาการ:** 
- Redirect ไป thank-you สำเร็จ
- ไม่มี email และ telegram
- ไม่มี log `=== POST CALLBACK STARTED ===` ใน console

**วิธีแก้:**
- ตรวจสอบ **Postback URL** ใน PaySolutions Dashboard
- ต้องตั้งเป็น: `https://yourdomain.com/api/payment/callback`
- ⚠️ **สำคัญ:** Postback URL ต้องเป็น HTTPS (ไม่สามารถใช้ localhost ได้)

### 2. ProductDetail ไม่มี BookingId
**อาการ:**
- มี log `=== POST CALLBACK STARTED ===`
- มี log `CRITICAL: Could not extract bookingId from ProductDetail`
- ไม่ส่ง email/telegram

**วิธีแก้:**
- ตรวจสอบว่า `ProductDetail` มี format `[BK1234567890] Car Rental...` หรือไม่
- ดู log: `ProductDetail value:` ว่าเป็นอะไร

### 3. Email/Telegram API Error
**อาการ:**
- มี log `✅ Booking payment confirmed`
- มี log `❌ Failed to send confirmation email`
- มี log `❌ Failed to send Telegram notification`

**วิธีแก้:**
- ตรวจสอบ email API credentials
- ตรวจสอบ Telegram bot token

## วิธีการ Debug

### 1. ตรวจสอบ Console Logs

หลังจากชำระเงินสำเร็จ ดู terminal logs:

```bash
npm run dev
```

**ควรจะเห็น logs เหล่านี้:**

```
=== POST CALLBACK STARTED ===
Request headers: {...}
=== PaySolutions Postback - Full Body ===
{
  "ReferenceNo": "...",
  "ProductDetail": "[BK1737192479123] Car Rental...",
  "Status": "CP",
  "StatusName": "COMPLETE"
}
Attempting to extract bookingId from ProductDetail: [BK1737192479123] Car Rental...
Extracted bookingId: BK1737192479123
✅ Booking BK1737192479123 payment confirmed
📧 Attempting to send confirmation email to: customer@email.com
✅ Confirmation email sent successfully
📱 Attempting to send Telegram notification
✅ Telegram notification sent successfully
```

### 2. ถ้าไม่มี POST Callback

**ไม่เห็น log `=== POST CALLBACK STARTED ===`:**

→ PaySolutions ไม่ได้ส่ง Postback มา

**วิธีแก้:**

1. **ตรวจสอบ Postback URL ใน PaySolutions Dashboard:**
   ```
   Postback URL: https://yourdomain.com/api/payment/callback
   ```

2. **ถ้าทำงานบน localhost:**
   - ต้องใช้ ngrok หรือ cloudflare tunnel
   ```bash
   # ติดตั้ง ngrok
   npm install -g ngrok
   
   # รัน ngrok
   ngrok http 3000
   
   # ใช้ URL ที่ได้
   https://abc123.ngrok-free.app/api/payment/callback
   ```

3. **อัพเดท .env:**
   ```env
   NEXT_PUBLIC_BASE_URL=https://abc123.ngrok-free.app
   ```

### 3. ถ้ามี POST Callback แต่ไม่ส่ง Email

**เห็น log `❌ Failed to send confirmation email`:**

→ Email API มีปัญหา

**ตรวจสอบ:**
1. Email API credentials ใน `.env`
2. Email service ทำงานหรือไม่
3. Email API endpoint: `/api/send-booking-email`

### 4. ถ้ามี POST Callback แต่ไม่ส่ง Telegram

**เห็น log `❌ Failed to send Telegram notification`:**

→ Telegram API มีปัญหา

**ตรวจสอบ:**
1. Telegram bot token ใน `.env`
2. Telegram chat ID ถูกต้องหรือไม่
3. Telegram API endpoint: `/api/telegram`

## Production Checklist

ก่อน deploy production:

- [ ] ตั้ง Postback URL ใน PaySolutions Dashboard เป็น production URL
- [ ] ตั้ง Return URL ใน PaySolutions Dashboard เป็น production URL
- [ ] อัพเดท `NEXT_PUBLIC_BASE_URL` ใน `.env` เป็น production URL
- [ ] ทดสอบ payment flow ครบทุกขั้นตอน
- [ ] ตรวจสอบว่า email ส่งถึงลูกค้า
- [ ] ตรวจสอบว่า Telegram notification เข้า

## PaySolutions Dashboard URLs

**Production:**
```
Return URL: https://yourdomain.com/api/payment/callback
Postback URL: https://yourdomain.com/api/payment/callback
```

**Development (with ngrok):**
```
Return URL: https://abc123.ngrok-free.app/api/payment/callback
Postback URL: https://abc123.ngrok-free.app/api/payment/callback
```

## Logging ที่เพิ่มเข้าไป

ระบบมี logging ครบทุกขั้นตอน:

1. ✅ POST callback received
2. ✅ Postback body
3. ✅ BookingId extraction
4. ✅ Database update
5. ✅ Email sending
6. ✅ Telegram sending

ดู console logs เพื่อ debug ปัญหา

## สรุป

**Flow ที่ถูกต้อง:**
```
User ชำระเงิน
  ↓
PaySolutions ส่ง POST callback
  ↓
Extract bookingId จาก ProductDetail
  ↓
Update database (PENDING → PAID)
  ↓
ส่ง Email confirmation
  ↓
ส่ง Telegram notification
  ↓
User เห็นหน้า thank-you
```

**ถ้าไม่ทำงาน:**
1. ตรวจสอบ console logs
2. ตรวจสอบ Postback URL configuration
3. ตรวจสอบ ngrok ถ้าใช้ localhost
4. ตรวจสอบ email/telegram credentials
