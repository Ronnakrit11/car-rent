'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, MapPin, Calendar, Clock, Car, User, Phone, Mail, CreditCard } from 'lucide-react'

interface BookingData {
  bookingId: string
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
  paymentMethod: string
  status: string
  createdAt: string
}

export default function ThankYouPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [bookingData, setBookingData] = useState<BookingData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const bookingId = searchParams.get('bookingId')
    
    if (bookingId) {
      // Fetch booking details from API
      fetchBookingDetails(bookingId)
    } else {
      setLoading(false)
    }
  }, [searchParams])

  const fetchBookingDetails = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`)
      if (response.ok) {
        const booking = await response.json()
        setBookingData(booking)
      }
    } catch (error) {
      console.error('Error fetching booking details:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const getPaymentMethodDisplayName = (method: string) => {
    switch (method) {
      case 'promptpay': return 'พร้อมเพย์'
      case 'card': return 'บัตรเครดิต/เดบิต'
      default: return method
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูลการจอง...</p>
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
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">ขอบคุณสำหรับการจอง!</h1>
          <p className="text-gray-600">การจองของคุณได้รับการยืนยันแล้ว</p>
        </div>

        {/* Booking Details Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-blue-600 flex items-center gap-2">
              <span>รายละเอียดการจอง</span>
              <span className="text-sm font-normal text-gray-500">#{bookingData.bookingId}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Route Information */}
            <div className="space-y-4">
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

            {/* Car Image */}
            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-6 flex items-center justify-center">
              <img 
                src={getCarImage(bookingData.carType)} 
                alt={getCarTypeDisplayName(bookingData.carType)}
                className="w-56 h-auto object-contain"
              />
            </div>

            <Separator />

            {/* Customer Information */}
            <div className="space-y-4">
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

            {/* Payment Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">ข้อมูลการชำระเงิน</h3>
              
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">วิธีการชำระเงิน</p>
                  <p className="text-gray-600">{getPaymentMethodDisplayName(bookingData.paymentMethod)}</p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <p className="text-lg font-semibold text-gray-800">ราคารวม</p>
                <p className="text-2xl font-bold text-green-600">{bookingData.price.toLocaleString()} BTH</p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-semibold">สถานะ: ชำระเงินเรียบร้อยแล้ว</p>
                <p className="text-green-600 text-sm">เราได้ส่งอีเมลยืนยันการจองไปยัง {bookingData.customerEmail} แล้ว</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            onClick={() => router.push('/')}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            กลับหน้าหลัก
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="flex-1"
          >
            พิมพ์ใบจอง
          </Button>
        </div>

        {/* Additional Information */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>หากมีคำถามเพิ่มเติม กรุณาติดต่อเราที่ 02-123-4567</p>
          <p className="mt-1">หรือส่งอีเมลมาที่ support@carrental.com</p>
        </div>
      </div>
    </div>
  )
}
