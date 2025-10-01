'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, MapPin, Calendar, Clock, Car, User, Phone, Mail, CreditCard } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'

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
      case 'promptpay': return t('payment.method.promptpay')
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('thankyou.title')}</h1>
          <p className="text-gray-600">{t('thankyou.subtitle')}</p>
        </div>

        {/* Booking Details Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-blue-600 flex items-center gap-2">
              <span>{t('summary.details')}</span>
              <span className="text-sm font-normal text-gray-500">#{bookingData.bookingId}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Route Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.route')}</p>
                  <p className="text-gray-600">
                    {getOriginDisplayName(bookingData.origin)} → {getDestinationDisplayName(bookingData.destination)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.date')}</p>
                  <p className="text-gray-600">{bookingData.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.time')}</p>
                  <p className="text-gray-600">{bookingData.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Car className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.vehicle')}</p>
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
              <h3 className="font-semibold text-gray-800">{t('payment.customer.info')}</h3>
              
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.name')}</p>
                  <p className="text-gray-600">{bookingData.customerName} {bookingData.customerSurname}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.phone')}</p>
                  <p className="text-gray-600">{bookingData.customerPhone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.email')}</p>
                  <p className="text-gray-600">{bookingData.customerEmail}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Payment Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800">Payment Information</h3>
              
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-800">{t('payment.payment.method')}</p>
                  <p className="text-gray-600">{getPaymentMethodDisplayName(bookingData.paymentMethod)}</p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <p className="text-lg font-semibold text-gray-800">{t('payment.total')}</p>
                <p className="text-2xl font-bold text-green-600">{bookingData.price.toLocaleString()} BTH</p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-semibold">Status: Payment Completed</p>
                <p className="text-green-600 text-sm">{t('thankyou.confirmation')} {bookingData.customerEmail}</p>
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
            {t('thankyou.new.booking')}
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="flex-1"
          >
            Print Booking
          </Button>
        </div>

        {/* Contact Section - Modern Design */}
        <div className="mt-8 space-y-4">
          {/* Contact Header */}
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">ติดต่อเรา</h3>
          </div>

          {/* Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {/* Phone Card */}
            <a 
              href="tel:0962546241"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md group"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs text-gray-600 font-medium">โทรหาเรา</p>
                <p className="text-base font-bold text-blue-600 group-hover:text-blue-700">096-254-6241</p>
              </div>
            </a>

            {/* Email Card */}
            <a 
              href="mailto:goodtriptaxiservice@gmail.com"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md group"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs text-gray-600 font-medium">อีเมล</p>
                <p className="text-sm font-bold text-purple-600 group-hover:text-purple-700 truncate">goodtriptaxiservice@gmail.com</p>
              </div>
            </a>
          </div>

          {/* LINE Contact Button */}
          <div className="text-center pt-2">
            <a 
              href="https://lin.ee/mxZQWz4" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#06C755] hover:bg-[#05b34b] text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 group"
            >
              <img 
                src="/linelogo.png" 
                alt="LINE" 
                className="w-7 h-7 group-hover:scale-110 transition-transform"
              />
              <span className="text-lg font-semibold">ติดต่อผ่าน LINE</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
