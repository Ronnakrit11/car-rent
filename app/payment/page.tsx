'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CreditCard, Smartphone, MapPin, Calendar, Clock, Car, User, Phone, Mail } from 'lucide-react'

interface BookingData {
  origin: string
  destination: string
  date: string
  time: string
  carType: string
  price: number
  customerName: string
  customerSurname: string
  customerPhone: string
  customerEmail: string
}

export default function PaymentPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [paymentMethod, setPaymentMethod] = useState('')
  const [bookingData, setBookingData] = useState<BookingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    // Get booking data from URL parameters
    const origin = searchParams.get('origin') || ''
    const destination = searchParams.get('destination') || ''
    const date = searchParams.get('date') || ''
    const time = searchParams.get('time') || ''
    const carType = searchParams.get('carType') || ''
    const price = parseInt(searchParams.get('price') || '0')
    const customerName = searchParams.get('customerName') || ''
    const customerSurname = searchParams.get('customerSurname') || ''
    const customerPhone = searchParams.get('customerPhone') || ''
    const customerEmail = searchParams.get('customerEmail') || ''

    if (origin && destination && carType) {
      setBookingData({
        origin,
        destination,
        date,
        time,
        carType,
        price,
        customerName,
        customerSurname,
        customerPhone,
        customerEmail
      })
    }
    setLoading(false)
  }, [searchParams])

  const getOriginDisplayName = (origin: string) => {
    switch (origin) {
      case 'suvarnabhumi': return 'สุวรรณภูมิ'
      case 'donmueang': return 'ดอนเมือง'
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

  const getCarImage = (carType: string) => {
    switch (carType) {
      case 'sedan': return '/rcamry.png'
      case 'innova': return '/innova.png'
      case 'fortuner': return '/fortune.png'
      case 'van': return '/van.png'
      default: return '/rcamry.png'
    }
  }

  const handlePayment = async () => {
    if (!paymentMethod || !bookingData) {
      alert('กรุณาเลือกวิธีการชำระเงิน')
      return
    }

    setIsProcessing(true)

    try {
      // Create booking in database
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          origin: bookingData.origin,
          destination: bookingData.destination,
          date: bookingData.date,
          time: bookingData.time,
          carType: bookingData.carType,
          price: bookingData.price,
          customerName: bookingData.customerName,
          customerSurname: bookingData.customerSurname,
          customerPhone: bookingData.customerPhone,
          customerEmail: bookingData.customerEmail,
          paymentMethod: paymentMethod
        })
      })

      if (response.ok) {
        const result = await response.json()
        // Redirect to thank you page with booking ID
        router.push(`/thank-you?bookingId=${result.bookingId}`)
      } else {
        throw new Error('Failed to create booking')
      }
    } catch (error) {
      console.error('Error processing payment:', error)
      alert('เกิดข้อผิดพลาดในการประมวลผลการชำระเงิน กรุณาลองใหม่อีกครั้ง')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleBack = () => {
    router.back()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">ไม่พบข้อมูลการจอง</h1>
          <Button onClick={() => router.push('/')} className="bg-blue-600 hover:bg-blue-700">
            กลับหน้าหลัก
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="flex items-center gap-2 hover:bg-white/80"
          >
            <ArrowLeft className="h-4 w-4" />
            ย้อนกลับ
          </Button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">ชำระเงิน</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Booking Summary */}
          <Card className="rounded-2xl border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-900">สรุปการจอง</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Route Information */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">เส้นทาง</p>
                    <p className="font-semibold text-gray-900">
                      {getOriginDisplayName(bookingData.origin)} → {getDestinationDisplayName(bookingData.destination)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">วันที่</p>
                    <p className="font-semibold text-gray-900">{bookingData.date}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">เวลา</p>
                    <p className="font-semibold text-gray-900">{bookingData.time}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Car className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">รถ</p>
                    <p className="font-semibold text-gray-900">{getCarTypeDisplayName(bookingData.carType)}</p>
                  </div>
                </div>
              </div>

              {/* Car Image */}
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4 flex items-center justify-center">
                <img 
                  src={getCarImage(bookingData.carType)} 
                  alt={getCarTypeDisplayName(bookingData.carType)}
                  className="w-48 h-auto object-contain"
                />
              </div>

              <Separator />

              {/* Customer Information */}
              <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">ข้อมูลลูกค้า</h3>
                
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">ชื่อ-นามสกุล</p>
                    <p className="font-medium text-gray-900">{bookingData.customerName} {bookingData.customerSurname}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">เบอร์โทร</p>
                    <p className="font-medium text-gray-900">{bookingData.customerPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">อีเมล</p>
                    <p className="font-medium text-gray-900 break-all">{bookingData.customerEmail}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Price */}
              <div className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center">
                <p className="text-white font-medium">ราคารวม</p>
                <p className="text-3xl font-bold text-white">{bookingData.price.toLocaleString()} <span className="text-lg">BTH</span></p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card className="rounded-2xl border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-900">วิธีการชำระเงิน</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                {/* PromptPay */}
                <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'promptpay' 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                }`}>
                  <RadioGroupItem value="promptpay" id="promptpay" />
                  <Label htmlFor="promptpay" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                      <Smartphone className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">พร้อมเพย์</p>
                      <p className="text-sm text-gray-500">ชำระผ่าน QR Code พร้อมเพย์</p>
                    </div>
                  </Label>
                </div>

                {/* Credit/Debit Card */}
                <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'card' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}>
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">บัตรเครดิต/เดบิต</p>
                      <p className="text-sm text-gray-500">ชำระด้วยบัตรเครดิตหรือเดบิต</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              <Separator />

              {/* Payment Button */}
              <Button
                onClick={handlePayment}
                disabled={!paymentMethod || isProcessing}
                className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 shadow-lg hover:shadow-xl transition-all"
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>กำลังดำเนินการ...</span>
                  </div>
                ) : (
                  `ชำระเงิน ${bookingData.price.toLocaleString()} BTH`
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center leading-relaxed">
                การกดชำระเงินแสดงว่าคุณยอมรับเงื่อนไขการใช้งาน
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
