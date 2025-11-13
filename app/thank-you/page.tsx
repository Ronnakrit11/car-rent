'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, MapPin, Calendar, Clock, Car, User, Phone, Mail, CreditCard } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'
import { BottomNavbar } from '@/components/bottom-navbar'

interface BookingData {
  bookingId: string
  origin: string
  destination: string
  originPlace?: string
  destinationPlace?: string
  originFlightNumber?: string
  destinationFlightNumber?: string
  originRoomNumber?: string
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
  paymentStatus: string
  paidAt?: string
  createdAt: string
  notificationsSent?: boolean // Track if notifications already sent
}

export default function ThankYouPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { t } = useLanguage()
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

  // Send notifications when booking is loaded (only if not already sent)
  useEffect(() => {
    if (bookingData && !bookingData.notificationsSent) {
      // Send notifications only if:
      // 1. Payment is PAID
      // 2. Notifications haven't been sent yet (checked from database)
      const shouldSendNotifications = bookingData.paymentStatus === 'PAID'
      
      if (shouldSendNotifications) {
        console.log('📧 Triggering notifications for booking:', bookingData.bookingId)
        console.log('Payment Status:', bookingData.paymentStatus)
        console.log('Notifications Sent:', bookingData.notificationsSent)
        sendNotifications(bookingData)
      }
    } else if (bookingData?.notificationsSent) {
      console.log('ℹ️ Notifications already sent for booking:', bookingData.bookingId)
    }
  }, [bookingData])

  const fetchBookingDetails = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings?bookingId=${bookingId}`)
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

  const sendNotifications = async (booking: BookingData) => {
    try {
      console.log('📧 Starting notification process for booking:', booking.bookingId)
      console.log('Current status:', booking.status, 'Payment status:', booking.paymentStatus)
      
      // Update booking status to CONFIRMED first (only if still PENDING)
      if (booking.status === 'PENDING') {
        console.log('📝 Updating booking status to CONFIRMED...')
        const updateResponse = await fetch(`/api/bookings/${booking.bookingId}/confirm`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingId: booking.bookingId })
        })

        if (!updateResponse.ok) {
          console.error('❌ Failed to confirm booking')
          return
        }
        console.log('✅ Booking confirmed')
      } else {
        console.log('ℹ️ Booking already confirmed, skipping status update')
      }

      // Send email notification
      try {
        const emailResponse = await fetch('/api/send-booking-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerEmail: booking.customerEmail,
            customerName: booking.customerName,
            customerSurname: booking.customerSurname,
            bookingId: booking.bookingId,
            origin: booking.origin,
            destination: booking.destination,
            originPlace: booking.originPlace,
            destinationPlace: booking.destinationPlace,
            originFlightNumber: booking.originFlightNumber,
            destinationFlightNumber: booking.destinationFlightNumber,
            date: booking.date,
            time: booking.time,
            carType: booking.carType,
            price: booking.price,
            paymentMethod: booking.paymentMethod
          })
        })

        if (emailResponse.ok) {
          console.log('✅ Email sent successfully')
        } else {
          console.error('❌ Failed to send email')
        }
      } catch (error) {
        console.error('❌ Error sending email:', error)
      }

      // Send Telegram notification
      try {
        const telegramResponse = await fetch('/api/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingId: booking.bookingId,
            customerName: booking.customerName,
            customerSurname: booking.customerSurname,
            customerEmail: booking.customerEmail,
            customerPhone: booking.customerPhone,
            origin: booking.origin,
            destination: booking.destination,
            originPlace: booking.originPlace,
            destinationPlace: booking.destinationPlace,
            originFlightNumber: booking.originFlightNumber,
            destinationFlightNumber: booking.destinationFlightNumber,
            date: booking.date,
            time: booking.time,
            carType: booking.carType,
            price: booking.price,
            paymentMethod: booking.paymentMethod
          })
        })

        if (telegramResponse.ok) {
          console.log('✅ Telegram notification sent successfully')
        } else {
          console.error('❌ Failed to send Telegram notification')
        }
      } catch (error) {
        console.error('❌ Error sending Telegram notification:', error)
      }

      // Mark notifications as sent in database
      try {
        console.log('📝 Marking notifications as sent in database...')
        const markSentResponse = await fetch(`/api/bookings/${booking.bookingId}/mark-notifications-sent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })

        if (markSentResponse.ok) {
          console.log('✅ Notifications marked as sent in database')
          // Refresh booking data to show updated status
          fetchBookingDetails(booking.bookingId)
        } else {
          console.error('❌ Failed to mark notifications as sent')
        }
      } catch (error) {
        console.error('❌ Error marking notifications as sent:', error)
      }
      
    } catch (error) {
      console.error('Error sending notifications:', error)
    }
  }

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
          <p className="mt-4 text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Booking not found</h1>
          <Button onClick={() => router.push('/')} className="bg-blue-600 hover:bg-blue-700">
            {t('thankyou.new.booking')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Success Header */}
        <div className="text-center mb-4">
          <div className="flex justify-center mb-2">
            <CheckCircle className="h-12 w-12 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">{t('thankyou.title')}</h1>
          <p className="text-sm text-gray-600">{t('thankyou.subtitle')}</p>
        </div>

        {/* Booking Details Card */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-blue-600 flex items-center gap-2">
              <span>{t('summary.details')}</span>
              <span className="text-xs font-normal text-gray-500">#{bookingData.bookingId}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Route Information - Compact Grid */}
            <div className="space-y-3">
              {/* Route - Full Width */}
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-gray-800">{t('payment.route')}</p>
                  <p className="text-sm text-gray-600 break-words">
                    {getOriginDisplayName(bookingData.origin)} → {getDestinationDisplayName(bookingData.destination)}
                  </p>
                  {bookingData.originPlace && (
                    <p className="text-xs text-gray-500 mt-1">
                      📍 ต้นทาง: {bookingData.originPlace}
                    </p>
                  )}
                  {bookingData.destinationPlace && (
                    <p className="text-xs text-gray-500 mt-1">
                      📍 ปลายทาง: {bookingData.destinationPlace}
                    </p>
                  )}
                  {bookingData.originFlightNumber && (
                    <p className="text-xs text-gray-500 mt-1">
                      ✈️ เลขไฟลท์ต้นทาง: {bookingData.originFlightNumber}
                    </p>
                  )}
                  {bookingData.destinationFlightNumber && (
                    <p className="text-xs text-gray-500 mt-1">
                      ✈️ เลขไฟลท์ปลายทาง: {bookingData.destinationFlightNumber}
                    </p>
                  )}
                  {bookingData.originRoomNumber && (
                    <p className="text-xs text-gray-500 mt-1">
                      🏨 เลขห้อง: {bookingData.originRoomNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Date, Time, Vehicle in Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{t('payment.date')}</p>
                    <p className="text-sm text-gray-600">{bookingData.date}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{t('payment.time')}</p>
                    <p className="text-sm text-gray-600">{bookingData.time}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Car className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{t('payment.vehicle')}</p>
                    <p className="text-sm text-gray-600">{getCarTypeDisplayName(bookingData.carType)}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-3" />

            {/* Customer Information - Compact */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-800 mb-2">{t('payment.customer.info')}</h3>
              
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800">{t('payment.name')}</p>
                    <p className="text-sm text-gray-600">{bookingData.customerName} {bookingData.customerSurname}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{t('payment.phone')}</p>
                    <p className="text-sm text-gray-600">{bookingData.customerPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Mail className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800">{t('payment.email')}</p>
                    <p className="text-sm text-gray-600 truncate">{bookingData.customerEmail}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-3" />

            {/* Payment Information - Compact */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-semibold text-gray-800">{t('payment.payment.method')}:</span>
                  <span className="text-sm text-gray-600">{getPaymentMethodDisplayName(bookingData.paymentMethod)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 bg-gray-50 rounded-lg px-3">
                <p className="text-base font-semibold text-gray-800">{t('payment.total')}</p>
                <p className="text-xl font-bold text-green-600">{bookingData.price.toLocaleString()} BTH</p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-800 font-semibold text-sm">Status: Payment Completed</p>
                <p className="text-green-600 text-xs">{t('thankyou.confirmation')} {bookingData.customerEmail}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => router.push('/')}
            className="flex-1 bg-blue-600 hover:bg-blue-700 h-10"
          >
            {t('thankyou.new.booking')}
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="flex-1 h-10"
          >
            Print Booking
          </Button>
        </div>

        {/* Refund Request Button */}
        <div className="mt-3">
          <a 
            href="https://lin.ee/mxZQWz4" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block"
          >
            <Button
              variant="outline"
              className="w-full h-10 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-400 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" />
              </svg>
              ขอเงินคืน (Request Refund)
            </Button>
          </a>
        </div>

        {/* Contact Section - Compact */}
        <div className="mt-4 space-y-3">
          {/* Contact Cards - Horizontal on Mobile */}
          <div className="grid grid-cols-2 gap-2">
            {/* Phone Card */}
            <a 
              href="tel:0962546241"
              className="flex flex-col items-center gap-1 p-3 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md group"
            >
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <p className="text-xs text-gray-600 font-medium">โทรหาเรา</p>
              <p className="text-sm font-bold text-blue-600 group-hover:text-blue-700">096-254-6241</p>
            </a>

            {/* Email Card */}
            <a 
              href="mailto:goodtriptaxiservice@gmail.com"
              className="flex flex-col items-center gap-1 p-3 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md group"
            >
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-xs text-gray-600 font-medium text-center">อีเมล</p>
              <p className="text-[10px] font-bold text-purple-600 group-hover:text-purple-700 text-center break-all leading-tight">goodtriptaxiservice@gmail.com</p>
            </a>
          </div>

          {/* LINE Contact Button */}
          <div className="text-center">
            <a 
              href="https://lin.ee/mxZQWz4" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#06C755] hover:bg-[#05b34b] text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 group w-full"
            >
              <img 
                src="/linelogo.png" 
                alt="LINE" 
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              />
              <span className="text-base font-semibold">ติดต่อผ่าน LINE</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <BottomNavbar />
    </div>
  )
}
