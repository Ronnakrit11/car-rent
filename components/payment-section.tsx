"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { CreditCard, Smartphone, Wallet, Shield, CheckCircle } from "lucide-react"
import { useBooking } from "@/contexts/booking-context"
import { ThankYouSection } from "./thank-you-section"

export function PaymentSection() {
  const [paymentMethod, setPaymentMethod] = React.useState("promptpay")
  const [isProcessing, setIsProcessing] = React.useState(false)
  const { bookingData, updateBookingData } = useBooking()

  // Calculate total price from booking data
  const routes = [
    {
      id: "suvarnabhumi-pattaya",
      name: "สุวรรณภูมิ ⇄ พัทยา",
      price: 1200,
      duration: "1.5 ชม.",
    },
    {
      id: "donmueang-pattaya",
      name: "ดอนเมือง ⇄ พัทยา",
      price: 1400,
      duration: "2 ชม.",
    },
    {
      id: "bangkok-daily",
      name: "เหมาวัน กรุงเทพฯ",
      price: 2500,
      duration: "8 ชม.",
    },
  ]

  const selectedRouteData = routes.find(route => route.id === bookingData.selectedRoute)
  const basePrice = selectedRouteData?.price || 1200
  const vehicleUpgrade = 300
  const expressway = 150
  const totalPrice = basePrice + vehicleUpgrade + expressway

  const handlePayment = async () => {
    setIsProcessing(true)
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsProcessing(false)
    
    // Generate booking details
    const bookingId = "BK" + Date.now().toString().slice(-6)
    const transactionId = "TXN" + Date.now().toString().slice(-8)
    const paymentMethodName = paymentMethod === "promptpay" ? "PromptPay" : 
                             paymentMethod === "credit" ? "บัตรเครดิต/เดบิต" : "TrueMoney Wallet"
    
    // Update booking data with payment info
    updateBookingData({
      paymentCompleted: true,
      bookingId,
      transactionId,
      paymentMethod: paymentMethodName
    })
  }

  // If payment is completed, show Thank You section
  if (bookingData.paymentCompleted) {
    return (
      <ThankYouSection 
        bookingId={bookingData.bookingId}
        paymentMethod={bookingData.paymentMethod}
        transactionId={bookingData.transactionId}
      />
    )
  }

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">6. ชำระเงิน</h2>
            <p className="text-muted-foreground">เลือกวิธีการชำระเงินที่สะดวกสำหรับท่าน</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Payment Methods */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    วิธีการชำระเงิน
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    {/* PromptPay */}
                    <div className="flex items-center space-x-2 p-4 border rounded-lg">
                      <RadioGroupItem value="promptpay" id="promptpay" />
                      <Label htmlFor="promptpay" className="flex items-center gap-3 cursor-pointer flex-1">
                        <Smartphone className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium">PromptPay QR Code</p>
                          <p className="text-sm text-muted-foreground">สแกน QR ผ่านแอปธนาคาร</p>
                        </div>
                      </Label>
                    </div>

                    {/* Credit Card */}
                    <div className="flex items-center space-x-2 p-4 border rounded-lg">
                      <RadioGroupItem value="credit" id="credit" />
                      <Label htmlFor="credit" className="flex items-center gap-3 cursor-pointer flex-1">
                        <CreditCard className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium">บัตรเครดิต/เดบิต</p>
                          <p className="text-sm text-muted-foreground">Visa, Mastercard, JCB</p>
                        </div>
                      </Label>
                    </div>

                    {/* TrueMoney */}
                    <div className="flex items-center space-x-2 p-4 border rounded-lg">
                      <RadioGroupItem value="truemoney" id="truemoney" />
                      <Label htmlFor="truemoney" className="flex items-center gap-3 cursor-pointer flex-1">
                        <Wallet className="h-5 w-5 text-orange-600" />
                        <div>
                          <p className="font-medium">TrueMoney Wallet</p>
                          <p className="text-sm text-muted-foreground">ชำระผ่าน TrueMoney</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {/* Payment Form */}
                  {paymentMethod === "promptpay" && (
                    <div className="mt-6 p-6 bg-blue-50 dark:bg-blue-950/20 rounded-lg text-center">
                      <div className="w-48 h-48 mx-auto bg-white rounded-lg flex items-center justify-center mb-4">
                        <div className="text-6xl">📱</div>
                      </div>
                      <p className="text-sm text-blue-800 dark:text-blue-200">สแกน QR Code ด้วยแอปธนาคารของท่าน</p>
                    </div>
                  )}

                  {paymentMethod === "credit" && (
                    <div className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="card-number">หมายเลขบัตร</Label>
                          <Input id="card-number" placeholder="1234 5678 9012 3456" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="card-name">ชื่อบนบัตร</Label>
                          <Input id="card-name" placeholder="ชื่อเต็มตามบัตร" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="expiry">วันหมดอายุ</Label>
                          <Input id="expiry" placeholder="MM/YY" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="cvv">CVV</Label>
                          <Input id="cvv" placeholder="123" />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "truemoney" && (
                    <div className="mt-6">
                      <div className="space-y-2">
                        <Label htmlFor="truemoney-phone">เบอร์โทรศัพท์ TrueMoney</Label>
                        <Input id="truemoney-phone" placeholder="08X-XXX-XXXX" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Payment Summary & Action */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>ยืนยันการจอง</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">฿{totalPrice.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">ยอดชำระทั้งสิ้น</p>
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span>การชำระเงินปลอดภัย 100%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>ยืนยันการจองทันที</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>ยกเลิกฟรี 24 ชม.ก่อน</span>
                    </div>
                  </div>

                  <Button className="w-full" size="lg" onClick={handlePayment} disabled={isProcessing}>
                    {isProcessing ? "กำลังดำเนินการ..." : "ยืนยันและชำระเงิน"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    การคลิก "ยืนยันและชำระเงิน" หมายความว่าท่านยอมรับ
                    <br />
                    <a href="#" className="text-primary hover:underline">
                      เงื่อนไขการใช้บริการ
                    </a>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
