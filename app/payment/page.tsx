'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CreditCard, Smartphone, MapPin, Calendar, Clock, Car, User, Phone, Mail } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'
import { BottomNavbar } from '@/components/bottom-navbar'

interface BookingData {
  origin: string
  destination: string
  originPlace: string
  destinationPlace: string
  originFlightNumber: string
  destinationFlightNumber: string
  originRoomNumber: string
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
  const { t, language } = useLanguage()
  const [paymentMethod, setPaymentMethod] = useState('')
  const [bookingData, setBookingData] = useState<BookingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  // Debug: Log current language
  React.useEffect(() => {
    console.log('Payment page current language:', language)
    console.log('Sample translation test:', t('payment.title'))
  }, [language, t])

  // Helper functions for display names with translation
  const getOriginDisplayName = (origin: string) => {
    switch (origin) {
      case 'suvarnabhumi': return t('location.suvarnabhumi')
      case 'donmueang': return t('location.donmueang')
      case 'samutprakarn-thonglor-sukhumvit': return t('location.samutprakarn')
      default: return origin
    }
  }

  const getDestinationDisplayName = (destination: string) => {
    switch (destination) {
      case 'pattaya': return t('location.pattaya')
      case 'banphe-huahin': return t('location.banphe-huahin')
      case 'pattaya-jaengwattana-bangkhen-charoennakorn': return t('location.pattaya-jaengwattana')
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
      case 'promptpay': return 'พร้อมเพย์ (PromptPay)'
      case 'full': return 'บัตรเครดิต/เดบิต'
      case 'truewallet': return 'TrueMoney Wallet'
      case 'alipay': return 'Alipay'
      case 'card': return t('payment.method.credit')
      default: return method
    }
  }

  useEffect(() => {
    // Get booking data from URL parameters
    const origin = searchParams.get('origin') || ''
    const destination = searchParams.get('destination') || ''
    const originPlace = searchParams.get('originPlace') || ''
    const destinationPlace = searchParams.get('destinationPlace') || ''
    const originFlightNumber = searchParams.get('originFlightNumber') || ''
    const destinationFlightNumber = searchParams.get('destinationFlightNumber') || ''
    const originRoomNumber = searchParams.get('originRoomNumber') || ''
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
        originPlace,
        destinationPlace,
        originFlightNumber,
        destinationFlightNumber,
        originRoomNumber,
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
      alert('กรุณาเลือกวิธีการชำระเงิน / Please select a payment method')
      return
    }

    setIsProcessing(true)

    try {
      // Step 1: Create booking in database first
      const bookingResponse = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          origin: bookingData.origin,
          destination: bookingData.destination,
          originPlace: bookingData.originPlace,
          destinationPlace: bookingData.destinationPlace,
          originFlightNumber: bookingData.originFlightNumber,
          destinationFlightNumber: bookingData.destinationFlightNumber,
          originRoomNumber: bookingData.originRoomNumber,
          date: bookingData.date,
          time: bookingData.time,
          carType: bookingData.carType,
          price: bookingData.price,
          customerName: bookingData.customerName,
          customerSurname: bookingData.customerSurname,
          customerPhone: bookingData.customerPhone,
          customerEmail: bookingData.customerEmail,
          paymentMethod: paymentMethod // Store selected payment channel
        })
      })

      if (!bookingResponse.ok) {
        throw new Error('Failed to create booking')
      }

      const booking = await bookingResponse.json()
      const bookingId = booking.bookingId

      // Step 2: Prepare PaySolutions payment
      const paymentResponse = await fetch('/api/payment/paysolutions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId: bookingId,
          refNo: bookingId,
          customerEmail: bookingData.customerEmail,
          productDetail: `Car Rental: ${getOriginDisplayName(bookingData.origin)} → ${getDestinationDisplayName(bookingData.destination)} | ${getCarTypeDisplayName(bookingData.carType)}`,
          total: bookingData.price,
          customerName: `${bookingData.customerName} ${bookingData.customerSurname}`,
          paymentChannel: paymentMethod // User selected channel: promptpay, full, truewallet, alipay
        })
      })

      if (!paymentResponse.ok) {
        throw new Error('Failed to prepare payment')
      }

      const paymentData = await paymentResponse.json()
      
      console.log('Payment prepared:', {
        bookingId: paymentData.bookingId,
        uniqueRefNo: paymentData.uniqueRefNo,
        paymentUrl: paymentData.paymentUrl
      })

      // Step 3: Create form and submit to PaySolutions
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = paymentData.paymentUrl

      // Add all payment parameters as hidden inputs
      Object.keys(paymentData.paymentData).forEach(key => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = key
        input.value = paymentData.paymentData[key]
        form.appendChild(input)
      })

      // Add custom returnurl with bookingId
      // Note: Postback URL is configured in PaySolutions Dashboard
      const returnUrlInput = document.createElement('input')
      returnUrlInput.type = 'hidden'
      returnUrlInput.name = 'returnurl'
      returnUrlInput.value = `${window.location.origin}/api/payment/callback?bookingId=${bookingId}`
      form.appendChild(returnUrlInput)

      document.body.appendChild(form)
      form.submit()

    } catch (error) {
      console.error('Error processing payment:', error)
      alert('เกิดข้อผิดพลาดในการประมวลผลการชำระเงิน กรุณาลองใหม่อีกครั้ง')
      setIsProcessing(false)
    }
  }

  const handleBack = () => {
    router.back()
  }

  if (loading || !bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>{t('common.loading')}</p>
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
            {t('payment.back')}
          </Button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">{t('payment.title')}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Booking Summary */}
          <Card className="rounded-2xl border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-900">{t('payment.booking.summary')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Route Information */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">{t('payment.route')}</p>
                    <p className="font-semibold text-gray-900">
                      {getOriginDisplayName(bookingData.origin)} → {getDestinationDisplayName(bookingData.destination)}
                    </p>
                    {bookingData.originPlace && (
                      <p className="text-sm text-gray-600 mt-1">
                        📍 ต้นทาง: {bookingData.originPlace}
                      </p>
                    )}
                    {bookingData.destinationPlace && (
                      <p className="text-sm text-gray-600 mt-1">
                        📍 ปลายทาง: {bookingData.destinationPlace}
                      </p>
                    )}
                    {bookingData.originFlightNumber && (
                      <p className="text-sm text-gray-600 mt-1">
                        ✈️ เลขไฟลท์ต้นทาง: {bookingData.originFlightNumber}
                      </p>
                    )}
                    {bookingData.destinationFlightNumber && (
                      <p className="text-sm text-gray-600 mt-1">
                        ✈️ เลขไฟลท์ปลายทาง: {bookingData.destinationFlightNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">{t('payment.date')}</p>
                    <p className="font-semibold text-gray-900">{bookingData.date}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">{t('payment.time')}</p>
                    <p className="font-semibold text-gray-900">{bookingData.time}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Car className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">{t('payment.vehicle')}</p>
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
                <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('payment.customer.info')}</h3>
                
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{t('payment.name')}</p>
                    <p className="font-medium text-gray-900">{bookingData.customerName} {bookingData.customerSurname}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{t('payment.phone')}</p>
                    <p className="font-medium text-gray-900">{bookingData.customerPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{t('payment.email')}</p>
                    <p className="font-medium text-gray-900 break-all">{bookingData.customerEmail}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Price */}
              <div className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center">
                <p className="text-white font-medium">{t('payment.total')}</p>
                <p className="text-3xl font-bold text-white">{bookingData.price.toLocaleString()} <span className="text-lg">BTH</span></p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card className="rounded-2xl border-0 shadow-lg bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-900">{t('payment.payment.method')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  {t('payment.select.method')}
                </p>
              </div>
              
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
                      <p className="font-semibold text-gray-900">{t('payment.method.promptpay.full')}</p>
                      <p className="text-sm text-gray-500">{t('payment.method.promptpay.desc')}</p>
                    </div>
                  </Label>
                </div>

                {/* Credit/Debit Card */}
                <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'full' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}>
                  <RadioGroupItem value="full" id="full" />
                  <Label htmlFor="full" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{t('payment.method.card')}</p>
                      <p className="text-sm text-gray-500">{t('payment.method.card.desc')}</p>
                    </div>
                  </Label>
                </div>

                {/* TrueMoney Wallet */}
                <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'truewallet' 
                    ? 'border-orange-500 bg-orange-50' 
                    : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                }`}>
                  <RadioGroupItem value="truewallet" id="truewallet" />
                  <Label htmlFor="truewallet" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <Smartphone className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{t('payment.method.truewallet')}</p>
                      <p className="text-sm text-gray-500">{t('payment.method.truewallet.desc')}</p>
                    </div>
                  </Label>
                </div>

                {/* Alipay */}
                <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'alipay' 
                    ? 'border-sky-500 bg-sky-50' 
                    : 'border-gray-200 hover:border-sky-300 hover:bg-gray-50'
                }`}>
                  <RadioGroupItem value="alipay" id="alipay" />
                  <Label htmlFor="alipay" className="flex items-center gap-3 cursor-pointer flex-1">
                    <div className="h-12 w-12 rounded-full bg-sky-100 flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-sky-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{t('payment.method.alipay')}</p>
                      <p className="text-sm text-gray-500">{t('payment.method.alipay.desc')}</p>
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
                    <span>{t('payment.processing')}</span>
                  </div>
                ) : (
                  `${t('payment.process')} ${bookingData.price.toLocaleString()} BTH`
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center leading-relaxed">
                {t('payment.terms')}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      <BottomNavbar />
    </div>
  )
}
