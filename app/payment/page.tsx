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

  const handlePayment = async () => {
    if (!paymentMethod || !bookingData) {
      alert('กรุณาเลือกวิธีการชำระเงิน')
      return
    }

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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            ย้อนกลับ
          </Button>
          <h1 className="text-2xl font-bold text-gray-800">ชำระเงิน</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-blue-600">สรุปการจอง</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Route Information */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">เส้นทาง</p>
                    <p className="text-gray-600">
                      {getOriginDisplayName(bookingData.origin)} → {getDestinationDisplayName(bookingData.destination)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">วันที่</p>
                    <p className="text-gray-600">{bookingData.date}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">เวลา</p>
                    <p className="text-gray-600">{bookingData.time}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Car className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">รถ</p>
                    <p className="text-gray-600">{getCarTypeDisplayName(bookingData.carType)}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Customer Information */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-800">ข้อมูลลูกค้า</h3>
                
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">ชื่อ-นามสกุล</p>
                    <p className="text-gray-600">{bookingData.customerName} {bookingData.customerSurname}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">เบอร์โทร</p>
                    <p className="text-gray-600">{bookingData.customerPhone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">อีเมล</p>
                    <p className="text-gray-600">{bookingData.customerEmail}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Price */}
              <div className="flex justify-between items-center">
                <p className="text-lg font-semibold text-gray-800">ราคารวม</p>
                <p className="text-2xl font-bold text-blue-600">{bookingData.price.toLocaleString()} BTH</p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-blue-600">วิธีการชำระเงิน</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                {/* PromptPay */}
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="promptpay" id="promptpay" />
                  <Label htmlFor="promptpay" className="flex items-center gap-3 cursor-pointer flex-1">
                    <Smartphone className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-semibold text-gray-800">พร้อมเพย์</p>
                      <p className="text-sm text-gray-600">ชำระผ่าน QR Code พร้อมเพย์</p>
                    </div>
                  </Label>
                </div>

                {/* Credit/Debit Card */}
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="font-semibold text-gray-800">บัตรเครดิต/เดบิต</p>
                      <p className="text-sm text-gray-600">ชำระด้วยบัตรเครดิตหรือเดบิต</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              <Separator />

              {/* Payment Button */}
              <Button
                onClick={handlePayment}
                disabled={!paymentMethod}
                className="w-full py-3 text-lg font-semibold bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300"
              >
                ชำระเงิน {bookingData.price.toLocaleString()} BTH
              </Button>

              <p className="text-xs text-gray-500 text-center">
                การกดชำระเงินแสดงว่าคุณยอมรับเงื่อนไขการใช้งาน
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
