'use client'

import React, { useEffect, useState } from 'react'
import { Header } from '@/components/header'
import { BottomNavbar } from '@/components/bottom-navbar'
import { Card, CardContent } from '@/components/ui/card'
import { Phone, Mail, MessageCircle, MapPin, Target, Eye, Users, Car, Shield, Clock } from 'lucide-react'

interface AboutData {
  id: string
  title: string
  subtitle: string | null
  content: string
  heroImage: string | null
  mission: string | null
  vision: string | null
  phone: string | null
  email: string | null
  lineId: string | null
  address: string | null
}

export default function AboutPage() {
  const [aboutData, setAboutData] = useState<AboutData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const response = await fetch('/api/about')
        if (response.ok) {
          const data = await response.json()
          setAboutData(data)
        }
      } catch (error) {
        console.error('Error fetching about data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAboutData()
  }, [])

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-16">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">กำลังโหลด...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-16">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 text-white">
          {aboutData?.heroImage && (
            <div className="absolute inset-0">
              <img 
                src={aboutData.heroImage} 
                alt={aboutData.title}
                className="w-full h-full object-cover opacity-20"
              />
            </div>
          )}
          <div className="relative container mx-auto px-4 py-16 sm:py-24 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              {aboutData?.title || 'เกี่ยวกับเรา'}
            </h1>
            {aboutData?.subtitle && (
              <p className="text-xl sm:text-2xl text-blue-100 max-w-2xl mx-auto">
                {aboutData.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="container mx-auto px-4 py-12 max-w-5xl">
          {/* Main Content */}
          {aboutData?.content && (
            <Card className="mb-8 border-0 shadow-lg">
              <CardContent className="p-6 sm:p-10">
                <div 
                  className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-p:text-gray-600 prose-a:text-blue-600"
                  dangerouslySetInnerHTML={{ __html: aboutData.content }}
                />
              </CardContent>
            </Card>
          )}

          {/* Mission & Vision */}
          {(aboutData?.mission || aboutData?.vision) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {aboutData?.mission && (
                <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <Target className="h-6 w-6 text-blue-600" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-800">พันธกิจ</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">{aboutData.mission}</p>
                  </CardContent>
                </Card>
              )}
              {aboutData?.vision && (
                <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-indigo-100 rounded-xl">
                        <Eye className="h-6 w-6 text-indigo-600" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-800">วิสัยทัศน์</h2>
                    </div>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">{aboutData.vision}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Features / Why Choose Us */}
          <Card className="mb-8 border-0 shadow-lg">
            <CardContent className="p-6 sm:p-10">
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">ทำไมต้องเลือกเรา</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center p-4">
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">ปลอดภัย</h3>
                  <p className="text-sm text-gray-500">คนขับมืออาชีพ ผ่านการตรวจสอบประวัติ</p>
                </div>
                <div className="text-center p-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Clock className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">ตรงเวลา</h3>
                  <p className="text-sm text-gray-500">บริการตรงเวลา ไม่ต้องรอนาน</p>
                </div>
                <div className="text-center p-4">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Car className="h-8 w-8 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">รถสะอาด</h3>
                  <p className="text-sm text-gray-500">รถใหม่ สะอาด พร้อมให้บริการ</p>
                </div>
                <div className="text-center p-4">
                  <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">บริการดี</h3>
                  <p className="text-sm text-gray-500">ทีมงานพร้อมดูแลตลอด 24 ชั่วโมง</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          {(aboutData?.phone || aboutData?.email || aboutData?.lineId || aboutData?.address) && (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 sm:p-10">
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">ข้อมูลติดต่อ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {aboutData?.phone && (
                    <a href={`tel:${aboutData.phone.replace(/-/g, '')}`} className="flex items-center gap-4 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors">
                      <div className="p-3 bg-blue-500 rounded-xl">
                        <Phone className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">โทรศัพท์</p>
                        <p className="font-semibold text-gray-800">{aboutData.phone}</p>
                      </div>
                    </a>
                  )}
                  {aboutData?.email && (
                    <a href={`mailto:${aboutData.email}`} className="flex items-center gap-4 p-4 rounded-xl bg-red-50 hover:bg-red-100 transition-colors">
                      <div className="p-3 bg-red-500 rounded-xl">
                        <Mail className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">อีเมล</p>
                        <p className="font-semibold text-gray-800">{aboutData.email}</p>
                      </div>
                    </a>
                  )}
                  {aboutData?.lineId && (
                    <a href="https://lin.ee/mxZQWz4" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-green-50 hover:bg-green-100 transition-colors">
                      <div className="p-3 bg-green-500 rounded-xl">
                        <MessageCircle className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">LINE</p>
                        <p className="font-semibold text-gray-800">{aboutData.lineId}</p>
                      </div>
                    </a>
                  )}
                  {aboutData?.address && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-purple-50">
                      <div className="p-3 bg-purple-500 rounded-xl">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">ที่อยู่</p>
                        <p className="font-semibold text-gray-800 whitespace-pre-line">{aboutData.address}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <BottomNavbar />
    </>
  )
}
