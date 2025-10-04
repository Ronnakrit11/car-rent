'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Car, LogOut, User, Phone, CheckCircle } from "lucide-react"

interface DriverSession {
  id: string
  firstName: string
  lastName: string
  phone: string
  status: string
  loginTime: number
}

export default function DriverDashboardPage() {
  const router = useRouter()
  const [driver, setDriver] = useState<DriverSession | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check driver session
    const session = localStorage.getItem('driverSession')
    if (!session) {
      router.push('/sign-in')
      return
    }

    try {
      const sessionData = JSON.parse(session)
      const loginTime = sessionData.loginTime
      const currentTime = Date.now()
      const sessionDuration = 24 * 60 * 60 * 1000 // 24 hours

      if (currentTime - loginTime > sessionDuration) {
        localStorage.removeItem('driverSession')
        router.push('/sign-in')
        return
      }

      setDriver(sessionData)
      setIsAuthenticated(true)
    } catch (err) {
      localStorage.removeItem('driverSession')
      router.push('/sign-in')
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('driverSession')
    router.push('/sign-in')
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Checking authentication...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full">
                <Car className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  แดชบอร์ดคนขับ
                </h1>
                <p className="text-gray-500 mt-1">ยินดีต้อนรับ, {driver?.firstName}</p>
              </div>
            </div>
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
            >
              <LogOut className="h-4 w-4" />
              ออกจากระบบ
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-8">
        {/* Welcome Card */}
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white mb-8">
          <CardContent className="pt-8 pb-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold border-4 border-white/30">
                {driver?.firstName.charAt(0)}{driver?.lastName.charAt(0)}
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  {driver?.firstName} {driver?.lastName}
                </h2>
                <div className="flex items-center gap-2 text-green-100">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-lg">คนขับที่ได้รับการอนุมัติ</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-700">
                <User className="h-5 w-5 text-green-600" />
                ข้อมูลส่วนตัว
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">ชื่อ-นามสกุล</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {driver?.firstName} {driver?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">เบอร์โทรศัพท์</p>
                  <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-green-600" />
                    {driver?.phone}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-700">
                <Car className="h-5 w-5 text-green-600" />
                สถานะ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">สถานะการอนุมัติ</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      อนุมัติแล้ว
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">การเข้าสู่ระบบ</p>
                  <p className="text-lg font-semibold text-gray-900">
                    เข้าสู่ระบบแล้ว
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coming Soon Section */}
        <Card className="border-0 shadow-lg">
          <CardContent className="py-12 text-center">
            <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">กำลังพัฒนา</h3>
            <p className="text-gray-600">
              ฟีเจอร์การจัดการงานและรายการเดินทางจะเปิดให้ใช้งานเร็วๆ นี้
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
