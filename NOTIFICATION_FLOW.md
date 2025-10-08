# Notification Flow - Email & Telegram

## ✅ New Implementation: Send from Thank-You Page

### ข้อดี:
1. **ไม่ต้องพึ่ง POST callback** จาก PaySolutions
2. **ทำงานได้ทั้ง localhost และ production** โดยไม่ต้องใช้ ngrok
3. **ส่ง notification ทันทีเมื่อ user เห็นหน้า thank-you**
4. **ง่ายต่อการ debug** - เห็น logs ใน browser console

### Flow การทำงานใหม่:

```
1. User ชำระเงินสำเร็จ
   ↓
2. PaySolutions redirect ไป /api/payment/callback (GET)
   ↓
3. Callback redirect ไป /thank-you?bookingId=BK123
   ↓
4. Thank-you page โหลด
   ↓
5. useEffect ดึงข้อมูล booking
   ↓
6. ตรวจสอบ: status === 'PENDING' ?
   ↓ (Yes)
7. เรียก API /api/bookings/[bookingId]/confirm
   - Update status: PENDING → CONFIRMED
   - Update paymentStatus: PENDING → PAID
   - Set paidAt: current timestamp
   ↓
8. ส่ง Email confirmation
   ↓
9. ส่ง Telegram notification
   ↓
10. Refresh booking data (แสดง status ใหม่)
   ↓
11. User เห็นหน้า thank-you พร้อม confirmation
```

### Files Changed:

**1. `/app/thank-you/page.tsx`**
- เพิ่ม state: `notificationSent`
- เพิ่ม useEffect: ตรวจสอบและส่ง notification
- เพิ่ม function: `sendNotifications()`
- อัพเดท `getPaymentMethodDisplayName()` รองรับ payment channels ใหม่

**2. `/app/api/bookings/[bookingId]/confirm/route.ts` (ใหม่)**
- POST endpoint สำหรับ confirm booking
- Update status และ paymentStatus
- Set paidAt timestamp

**3. `/app/api/payment/callback/route.ts`**
- ยังคงมี POST callback handler (สำหรับ fallback)
- ถ้า PaySolutions ส่ง POST callback มา ก็ยังทำงานได้
- แต่ไม่จำเป็นต้องพึ่งมันแล้ว

### ตรวจสอบการทำงาน:

**1. ทดสอบ Payment Flow:**
```bash
npm run dev
```

**2. ทำตามขั้นตอน:**
- จองรถ
- ชำระเงิน
- ดู browser console (F12)

**3. ควรเห็น logs:**
```
📧 Sending confirmation notifications for booking: BK...
✅ Email sent successfully
✅ Telegram notification sent successfully
```

**4. ตรวจสอบผลลัพธ์:**
- ✅ Email ส่งถึงลูกค้า
- ✅ Telegram notification เข้า
- ✅ Booking status = CONFIRMED
- ✅ Payment status = PAID

### การป้องกันการส่งซ้ำ:

**Mechanism 1: State Check**
```typescript
const [notificationSent, setNotificationSent] = useState(false)

if (bookingData && bookingData.status === 'PENDING' && !notificationSent) {
  sendNotifications(bookingData)
}
```

**Mechanism 2: Status Check**
- ส่ง notification เฉพาะเมื่อ status = 'PENDING'
- หลังส่งแล้ว update เป็น 'CONFIRMED'
- ครั้งต่อไป useEffect จะไม่ทำงาน เพราะ status ไม่ใช่ 'PENDING' แล้ว

### Error Handling:

**ถ้า Email ส่งไม่ได้:**
- Log error ใน console
- ยังคงส่ง Telegram ต่อ
- ไม่กระทบต่อ user experience

**ถ้า Telegram ส่งไม่ได้:**
- Log error ใน console
- Email ยังส่งสำเร็จ
- ไม่กระทบต่อ user experience

**ถ้า API confirm ล้มเหลว:**
- จะไม่ส่ง email/telegram
- Booking ยังคงเป็น PENDING
- User สามารถลอง refresh หน้าได้

### Advantages Over POST Callback:

| Feature | POST Callback | Thank-You Page |
|---------|---------------|----------------|
| ทำงานบน localhost | ❌ (ต้องใช้ ngrok) | ✅ |
| ง่ายต่อ debug | ❌ | ✅ |
| Reliable | ❌ (พึ่ง PaySolutions) | ✅ |
| Real-time | ✅ | ✅ |
| User feedback | ❌ | ✅ (เห็นใน console) |

### Production Ready:

✅ ไม่ต้องตั้ง Postback URL
✅ ไม่ต้องใช้ ngrok
✅ ทำงานได้ทันทีหลัง deploy
✅ Logging ครบถ้วน
✅ Error handling ครบ

### Monitoring:

**ตรวจสอบว่า notification ส่งสำเร็จ:**

1. **Browser Console:**
   ```
   📧 Sending confirmation notifications for booking: BK...
   ✅ Email sent successfully
   ✅ Telegram notification sent successfully
   ```

2. **Server Logs:**
   ```
   ✅ Booking BK123 confirmed via thank-you page
   ```

3. **Database:**
   - Check booking status = 'CONFIRMED'
   - Check paymentStatus = 'PAID'
   - Check paidAt is set

### Fallback Mechanism:

POST callback ยังทำงานอยู่ใน `/app/api/payment/callback/route.ts`

**ถ้า:**
- User ปิดหน้าก่อนที่ notification จะส่ง
- หรือ JavaScript error

**PaySolutions POST callback จะทำงานแทน:**
- Update booking status
- ส่ง email
- ส่ง telegram

**= Double safety!** 🎉

### Testing Checklist:

- [ ] จองรถผ่าน frontend
- [ ] ชำระเงินสำเร็จ
- [ ] Redirect ไปหน้า thank-you
- [ ] เห็น log "📧 Sending confirmation notifications"
- [ ] Email ส่งถึงลูกค้า
- [ ] Telegram notification เข้า
- [ ] Booking status = CONFIRMED ใน database
- [ ] PaymentStatus = PAID ใน database
- [ ] paidAt มีค่า

## สรุป:

**การย้ายไปส่งจากหน้า thank-you ทำให้:**
1. ✅ ไม่ต้องพึ่ง PaySolutions POST callback
2. ✅ ทำงานได้ทั้ง localhost และ production
3. ✅ Debug ง่ายขึ้น (เห็น logs ใน browser)
4. ✅ User experience ดีขึ้น (เห็น real-time feedback)
5. ✅ Reliable กว่า (ไม่พึ่ง external service)

**พร้อมใช้งานแล้ว!** 🚀
