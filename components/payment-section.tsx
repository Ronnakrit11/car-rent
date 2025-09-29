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
import { useLanguage } from "@/contexts/language-context"
import { ThankYouSection } from "./thank-you-section"
import { toast } from "sonner"

export function PaymentSection() {
  const [paymentMethod, setPaymentMethod] = React.useState("promptpay")
  const [isProcessing, setIsProcessing] = React.useState(false)
  const { bookingData, updateBookingData } = useBooking()
  const { t } = useLanguage()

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
    
    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000))
      
      // Generate booking details
      const bookingId = "BK" + Date.now().toString().slice(-6)
      const transactionId = "TXN" + Date.now().toString().slice(-8)
      const paymentMethodName = paymentMethod === "promptpay" ? "PromptPay" : 
                               paymentMethod === "credit" ? "บัตรเครดิต/เดบิต" : "TrueMoney Wallet"

      // Map route IDs to match database
      const routeIdMap: Record<string, string> = {
        'suvarnabhumi-pattaya': 'suvarnabhumi-pattaya',
        'donmueang-pattaya': 'donmueang-pattaya', 
        'bangkok-daily': 'bangkok-daily',
        'bangkok-hourly': 'bangkok-hourly'
      }

      // Map vehicle types to match database
      const vehicleIdMap: Record<string, string> = {
        'Sedan': 'sedan',
        'SUV': 'suv', 
        'Van': 'van'
      }

      // Save booking to database
      const bookingPayload = {
        customerName: bookingData.customerName || 'Guest Customer',
        customerEmail: bookingData.customerEmail || '',
        customerPhone: bookingData.customerPhone || '',
        routeId: routeIdMap[bookingData.selectedRoute] || 'suvarnabhumi-pattaya',
        vehicleId: vehicleIdMap[bookingData.selectedVehicle] || 'sedan',
        carId: bookingData.selectedCar || null,
        pickupDate: bookingData.selectedDate ? bookingData.selectedDate.toISOString() : new Date().toISOString(),
        pickupTime: bookingData.selectedTime || '10:00',
        returnDate: null, // Add return date logic if needed
        returnTime: null,
        flightNumber: bookingData.flightNo || null,
        passengers: bookingData.passengers || 1,
        pickupLocation: bookingData.pickupLocation || '',
        dropoffLocation: bookingData.dropoffLocation || '',
        pickupNotes: bookingData.pickupNotes || '',
        dropoffNotes: bookingData.dropoffNotes || '',
        basePrice: selectedRouteData?.price || 1200,
        vehicleUpgrade: 300,
        expresswayFee: 150,
        totalPrice: (selectedRouteData?.price || 1200) + 300 + 150,
        paymentMethod: paymentMethod.toUpperCase(),
        specialRequests: bookingData.specialRequests || '',
        language: 'th', // You can get this from language context
      }

      // Save to database
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingPayload),
      })

      if (!response.ok) {
        throw new Error('Failed to save booking to database')
      }

      const savedBooking = await response.json()
      console.log('Booking saved to database:', savedBooking)
      
      // Get selected car data for email
      const carModels = {
        Sedan: [
          { id: "toyota-camry", name: "Toyota Camry", year: "2022", features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi"] },
          { id: "honda-accord", name: "Honda Accord", year: "2023", features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"] },
          { id: "nissan-altima", name: "Nissan Altima", year: "2022", features: ["เครื่องปรับอากาศ", "เบาะหนัง", "Bluetooth", "GPS"] },
        ],
        SUV: [
          { id: "toyota-fortuner", name: "Toyota Fortuner", year: "2023", features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi", "กระจกฟิล์ม"] },
          { id: "ford-everest", name: "Ford Everest", year: "2022", features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "Android Auto"] },
          { id: "isuzu-mu-x", name: "Isuzu MU-X", year: "2023", features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"] },
        ],
        Van: [
          { id: "toyota-hiace", name: "Toyota Hiace", year: "2022", features: ["เครื่องปรับอากาศ", "เบาะนั่งสบาย", "GPS", "WiFi", "ที่วางกระเป๋า"] },
          { id: "hyundai-h1", name: "Hyundai H1", year: "2023", features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "Android Auto", "โต๊ะพับได้"] },
          { id: "nissan-urvan", name: "Nissan Urvan", year: "2022", features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"] },
        ],
      }

      const selectedCarData = bookingData.selectedVehicle && bookingData.selectedCar 
        ? carModels[bookingData.selectedVehicle as keyof typeof carModels]?.find(car => car.id === bookingData.selectedCar)
        : null

      // Format date for email
      const formatDate = (date: Date | undefined) => {
        if (!date) return "ไม่ระบุ"
        return date.toLocaleDateString('th-TH', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'long'
        })
      }

      // Send confirmation email if customer email is provided
      if (bookingData.customerEmail) {
        const emailData = {
          bookingId,
          customerEmail: bookingData.customerEmail,
          customerName: bookingData.customerName || "ลูกค้า",
          route: selectedRouteData?.name || "ไม่ระบุเส้นทาง",
          vehicle: bookingData.selectedVehicle || "ไม่ระบุประเภทรถ",
          selectedCar: selectedCarData,
          date: formatDate(bookingData.selectedDate),
          time: bookingData.selectedTime || "ไม่ระบุ",
          flightNo: bookingData.flightNo,
          passengers: bookingData.passengers || 4,
          basePrice,
          vehicleUpgrade,
          expressway,
          total: totalPrice,
          paymentMethod: paymentMethodName,
          transactionId
        }

        try {
          const response = await fetch('/api/send-booking-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(emailData),
          })

          if (!response.ok) {
            console.error('Failed to send email:', await response.text())
            toast.warning("การจองสำเร็จ แต่ไม่สามารถส่งอีเมลยืนยันได้", {
              description: "กรุณาติดต่อทีมงานเพื่อขอใบยืนยัน",
              duration: 7000,
            })
          } else {
            console.log('Confirmation email sent successfully')
            toast.success("ส่งอีเมลยืนยันแล้ว!", {
              description: "กรุณาตรวจสอบอีเมลของท่าน",
              duration: 5000,
            })
          }
        } catch (emailError) {
          console.error('Error sending email:', emailError)
          toast.warning("การจองสำเร็จ แต่ไม่สามารถส่งอีเมลยืนยันได้", {
            description: "กรุณาติดต่อทีมงานเพื่อขอใบยืนยัน",
            duration: 7000,
          })
        }
      }
      
      // Update booking data with payment info
      updateBookingData({
        paymentCompleted: true,
        bookingId,
        transactionId,
        paymentMethod: paymentMethodName
      })

      // Show success toast
      toast.success("จองสำเร็จ!", {
        description: `รหัสการจอง: ${bookingId}`,
        duration: 5000,
      })

      // Scroll to thank you section after a short delay (works on all screen sizes)
      setTimeout(() => {
        const thankYouSection = document.getElementById('thank-you-section')
        if (thankYouSection) {
          // Use scrollIntoView for better cross-device compatibility
          thankYouSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
            inline: 'nearest'
          })
        } else {
          // Fallback to scroll to top if section not found
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          })
        }
      }, 800) // Slightly longer delay to ensure Thank You section is rendered
      
    } catch (error) {
      console.error('Payment error:', error)
      
      // Show error toast
      toast.error("เกิดข้อผิดพลาดในการชำระเงิน", {
        description: "กรุณาลองใหม่อีกครั้ง",
        duration: 5000,
      })
    } finally {
      setIsProcessing(false)
    }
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
