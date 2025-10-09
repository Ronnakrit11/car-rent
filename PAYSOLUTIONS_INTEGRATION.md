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

### POST /api/payment/callback (Postback)
**Purpose:** Handle payment postback from PaySolutions

**PaySolutions Postback Format:**
```json
{
  "ReferenceNo": "BK1234567890",
  "OrderNo": "012345666",
  "MerchantID": "87147068",
  "ProductDetail": "Car Rental Booking",
  "Total": 1000.0,
  "CardType": "V",
  "CustomerEmail": "customer@email.com",
  "CurrencyCode": "00",
  "Status": "CP",
  "StatusName": "COMPLETE",
  "PostBackUrl": "https://yourdomain.com/api/payment/callback",
  "PostBackCompleted": "true",
  "OrderDateTime": "2024-01-01T10:00:00.000+00:00"
}
```

**Status Codes:**
- `Status: "CP"` + `StatusName: "COMPLETE"` = Payment successful
- Other values = Payment failed/cancelled

**Response:**
```json
{
  "success": true,
  "message": "Postback processed"
}
```

### GET /api/payment/callback (Return URL)
**Purpose:** Handle user redirect after payment

**Query Parameters (from PaySolutions):**
- `refno` or `ReferenceNo`: Booking ID
- `status` or `Status`: Payment status code
- `StatusName`: Human-readable status (e.g., "COMPLETE")

**Behavior:**
- If `Status === 'CP'` or `StatusName === 'COMPLETE'` → Redirect to `/thank-you`
- Otherwise → Redirect to `/payment-failed`

## Payment URL

**Correct URL:** `https://payments.paysolutions.asia/payment`

## Required Parameters

All parameters must be lowercase:
- `merchantid` - Merchant ID (8 digits): `87147068`
- `refno` - Reference number (max 12 chars, unique per transaction)
- `customeremail` - Customer email (max 100 chars)
- `productdetail` - Product description (max 255 chars)
- `total` - Total amount as string (e.g., "1000")
- `channel` - Payment channel (required!)
- `lang` - Language: `TH` or `EN` (optional)
- `cc` - Currency code: `00` = Baht (optional)

## Payment Channels

PaySolutions supports multiple payment channels via the `channel` parameter:
- **full** - Full Payment VISA/Mastercard (default - lets user choose all methods)
- **amex** - Full Payment American Express
- **cup** - Full Payment Union Pay
- **installment** - Installment (minimum 3000 THB)
- **bill** - Bill Payment
- **promptpay** - PromptPay QR Code
- **alipay** - Alipay
- **wechat** - WeChat Pay
- **truewallet** - True Money Wallet
- **ibanking** - Internet Banking (general, minimum 15 THB)
- **ibanking_kbank** - Kasikorn Bank
- **ibanking_scb** - SCB Bank
- **ibanking_ktb** - Krungthai Bank
- **ibanking_bay** - Krungsri Bank
- **ibanking_bbl** - Bangkok Bank
- **ibanking_ttb** - TTB Bank

**Note:** We use `channel: 'full'` to let users choose any payment method at the gateway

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

## Callback URL Configuration in PaySolutions Dashboard

You **MUST** configure these URLs in your PaySolutions merchant dashboard:

1. **Return URL** (where user is redirected after payment):
   ```
   https://yourdomain.com/api/payment/callback
   ```
   - This is a **GET request**
   - User sees this URL after completing payment
   - Our handler redirects to `/thank-you` or `/payment-failed`

2. **Postback URL** (background notification):
   ```
   https://yourdomain.com/api/payment/callback
   ```
   - This is a **POST request**
   - PaySolutions sends payment status here in the background
   - Used to update database (PENDING → PAID)
   - More reliable than Return URL

**Important:** Both URLs point to the same endpoint, but handle different HTTP methods (GET/POST)

### For Local Testing

If testing on localhost, you need to expose your local server using ngrok or similar:

```bash
# Install ngrok
npm install -g ngrok

# Expose localhost:3000
ngrok http 3000

# Use the ngrok URL in PaySolutions dashboard
# Example: https://abc123.ngrok-free.app/api/payment/callback
```

## Error Handling

### Common Issues
1. **Missing credentials**: Check .env file
2. **Callback not working**: Verify callback URL in PaySolutions dashboard
3. **Payment status not updating**: Check database connection and Prisma client

### Error Pages
- **Success**: `/thank-you?bookingId=BK1234567890`
- **Failed**: `/payment-failed?reason=failed`

## Security Considerations

### ✅ Implemented Security Features

1. **API Keys Protection**
   - All credentials stored in environment variables
   - Never exposed to frontend
   - Server-side only processing

2. **Full Merchant ID Verification**
   - Callback handler verifies complete merchant ID (not just last 5 digits)
   - Returns 403 Unauthorized if merchant ID doesn't match
   - Logs security alerts with IP addresses

3. **Signature Verification (Ready)**
   - HMAC SHA256 signature verification function implemented
   - Currently disabled pending PaySolutions signature format confirmation
   - Uncomment verification code after confirming with PaySolutions support

4. **Idempotency Protection**
   - Checks if callback already processed
   - Prevents duplicate payment confirmations
   - Returns success for duplicate callbacks without re-processing

5. **Generic Error Messages**
   - No internal data exposed in error responses
   - Detailed logging for debugging (server-side only)
   - Clean error messages returned to clients

6. **Database Security**
   - Transaction safety with proper error handling
   - Payment status updates are atomic
   - All changes logged with timestamps

7. **HTTPS Required**
   - Payment callbacks must use HTTPS in production
   - Secure data transmission

### ⚠️ Recommended Additional Security

1. **IP Whitelist**: Contact PaySolutions for their IP ranges and implement IP filtering
2. **Rate Limiting**: Add rate limiting to callback endpoint to prevent DDoS
3. **Monitoring**: Set up alerts for failed verification attempts
4. **Regular Audits**: Review security logs periodically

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
