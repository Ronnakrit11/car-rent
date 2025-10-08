# PaySolutions Integration Guide

## Overview
ระบบชำระเงินได้ถูก integrate กับ PaySolutions แล้ว ผู้ใช้สามารถชำระเงินจริงผ่าน PaySolutions gateway ได้

## Payment Flow

### 1. User Journey
```
User เลือกเส้นทาง + รถ 
  ↓
กรอกข้อมูลส่วนตัว
  ↓
หน้า Payment (เลือกวิธีการชำระเงิน)
  ↓
Redirect ไปยัง PaySolutions Gateway
  ↓
User ชำระเงินผ่าน PromptPay/บัตรเครดิต/ธนาคาร
  ↓
กลับมาหน้า Thank You (ถ้าสำเร็จ) หรือ Payment Failed (ถ้าล้มเหลว)
```

### 2. Technical Flow
```
1. User clicks "ดำเนินการชำระเงิน"
2. Create booking in database (status: PENDING)
3. Call /api/payment/paysolutions to prepare payment
4. Auto-submit form to PaySolutions gateway
5. User completes payment at PaySolutions
6. PaySolutions sends callback to /api/payment/callback
7. Update booking status to PAID or FAILED
8. Redirect user to thank-you or payment-failed page
```

## Files Created/Modified

### New Files
1. **`/app/api/payment/paysolutions/route.ts`**
   - Payment initialization API
   - Prepares payment data for PaySolutions
   - Returns payment URL and parameters

2. **`/app/api/payment/callback/route.ts`**
   - Handles payment callback from PaySolutions
   - Updates booking payment status
   - Redirects user to appropriate page

3. **`/app/payment-failed/page.tsx`**
   - Error page for failed payments
   - Shows error message and retry options

### Modified Files
1. **`/app/payment/page.tsx`**
   - Updated payment method selection (single option: "ช่องทางการชำระเงินทั้งหมด")
   - Integrated with PaySolutions API
   - Auto-submits payment form

2. **`/prisma/schema.prisma`**
   - Changed default paymentStatus from PAID to PENDING
   - Added paidAt timestamp field

## Environment Variables Required

Add these to your `.env` file:
```env
PAYSOLUTION_APIKEY=y4JW3HUK
PAYSOLUTION_SECRETKEY=scHey5ehpSVpTr0w
PAYSOLUTION_MERCHANTID=87147068
```

## API Endpoints

### POST /api/payment/paysolutions
**Purpose:** Initialize payment with PaySolutions

**Request Body:**
```json
{
  "bookingId": "BK1234567890",
  "refNo": "BK1234567890",
  "customerEmail": "customer@email.com",
  "productDetail": "Car Rental: สุวรรณภูมิ → พัทยา | SEDAN",
  "total": 1000,
  "customerName": "John Doe",
  "paymentChannel": "00"
}
```

**Response:**
```json
{
  "success": true,
  "paymentUrl": "https://www.thaiepay.com/epaylink/payment.aspx",
  "paymentData": {
    "merchantId": "87147068",
    "refNo": "BK1234567890",
    "customerEmail": "customer@email.com",
    "productDetail": "Car Rental: สุวรรณภูมิ → พัทยา | SEDAN",
    "total": 1000,
    "cc": "00",
    "customField1": "BK1234567890",
    "customField2": "John Doe"
  }
}
```

### POST /api/payment/callback
**Purpose:** Handle payment callback from PaySolutions

**Expected Parameters:**
- `refno`: Reference number (booking ID)
- `merchantid`: Merchant ID
- `status`: Payment status ('00' or 'success' = successful)
- `total`: Payment amount
- `customField1`: Booking ID
- `customField2`: Customer name

### GET /api/payment/callback
**Purpose:** Handle user redirect after payment

**Query Parameters:**
- `refno`: Reference number
- `status`: Payment status
- `customField1`: Booking ID

## Payment Channels

PaySolutions supports multiple payment channels:
- **00**: Let user choose at payment gateway (default)
- **PromptPay**: QR Code payment
- **Credit/Debit Cards**: Visa, Mastercard, etc.
- **Internet Banking**: Various Thai banks

## Database Schema Updates

### Booking Model Changes
```prisma
model Booking {
  // ...
  paymentMethod   String        // "all" (let user choose at gateway)
  paymentStatus   PaymentStatus @default(PENDING) // Changed from PAID
  paidAt          DateTime?     // Timestamp when payment completed
  // ...
}

enum PaymentStatus {
  PENDING   // Initial status when booking created
  PAID      // After successful payment
  FAILED    // After failed payment
  REFUNDED  // For refunds
}
```

## Testing

### Test Payment Flow
1. Go to homepage and select route
2. Choose car type
3. Fill customer information
4. Click "ดำเนินการต่อ" to go to payment page
5. Select payment method
6. Click "ดำเนินการชำระเงิน"
7. You will be redirected to PaySolutions payment gateway
8. Complete payment (use test credentials if in test mode)
9. After payment, you'll be redirected back to thank-you page

### Important Notes for Testing
- Ensure .env variables are set correctly
- PaySolutions may have test and production modes
- Check with PaySolutions for test payment credentials
- Monitor console logs for callback data

## Callback URL Configuration

You need to configure these URLs in PaySolutions dashboard:
- **Return URL**: `https://yourdomain.com/api/payment/callback`
- **Background URL**: `https://yourdomain.com/api/payment/callback` (POST)

## Error Handling

### Common Issues
1. **Missing credentials**: Check .env file
2. **Callback not working**: Verify callback URL in PaySolutions dashboard
3. **Payment status not updating**: Check database connection and Prisma client

### Error Pages
- **Success**: `/thank-you?bookingId=BK1234567890`
- **Failed**: `/payment-failed?reason=failed`

## Security Considerations

1. **API Keys**: Never expose API keys in frontend code
2. **Merchant ID Verification**: Callback handler verifies merchant ID
3. **HTTPS Required**: Payment callbacks must use HTTPS in production
4. **Database**: Payment status updates are logged

## Next Steps

1. **Test in Production**: Use real payment credentials
2. **Monitor Callbacks**: Set up logging for payment callbacks
3. **Email Notifications**: Consider sending payment confirmation emails
4. **Refund Flow**: Implement refund handling if needed
5. **Admin Dashboard**: Add payment status display in admin panel

## Support

For PaySolutions support:
- Tel: 02-821-6163
- Sale: 090-198-4800
- Sale: 065-524-9951
- Website: https://paysolutions.asia
- API Docs: https://api-docs.paysolutions.asia
