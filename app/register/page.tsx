'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Car, Upload, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react"
import Image from 'next/image'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    lineId: '',
    carModel: '',
    carYear: ''
  })
  const [idCardImage, setIdCardImage] = useState<File | null>(null)
  const [idCardImagePreview, setIdCardImagePreview] = useState<string>('')
  const [carImage, setCarImage] = useState<File | null>(null)
  const [carImagePreview, setCarImagePreview] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 10MB')
        return
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        setError('กรุณาอัพโหลดไฟล์รูปภาพ (JPEG, PNG, หรือ WebP)')
        return
      }

      setIdCardImage(file)
      setIdCardImagePreview(URL.createObjectURL(file))
      setError('')
    }
  }

  const handleCarImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 10MB')
        return
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        setError('กรุณาอัพโหลดไฟล์รูปภาพ (JPEG, PNG, หรือ WebP)')
        return
      }

      setCarImage(file)
      setCarImagePreview(URL.createObjectURL(file))
      setError('')
    }
  }

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('กรุณากรอกชื่อ')
      return false
    }
    if (!formData.lastName.trim()) {
      setError('กรุณากรอกนามสกุล')
      return false
    }
    if (!formData.phone.trim()) {
      setError('กรุณากรอกเบอร์โทรศัพท์')
      return false
    }
    // Basic phone validation (10 digits)
    if (!/^[0-9]{10}$/.test(formData.phone.replace(/-/g, ''))) {
      setError('เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก')
      return false
    }
    if (!formData.password || formData.password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
      return false
    }
    if (!formData.lineId.trim()) {
      setError('กรุณากรอก LINE ID')
      return false
    }
    if (!idCardImage) {
      setError('กรุณาอัพโหลดรูปถ่ายคู่กับบัตรประชาชน')
      return false
    }
    if (!carImage) {
      setError('กรุณาอัพโหลดรูปรถ')
      return false
    }
    if (!formData.carModel.trim()) {
      setError('กรุณากรอกรุ่นรถ')
      return false
    }
    if (!formData.carYear.trim()) {
      setError('กรุณากรอกปีรถ')
      return false
    }
    // Validate car year (must be a 4-digit number)
    if (!/^[0-9]{4}$/.test(formData.carYear)) {
      setError('ปีรถต้องเป็นตัวเลข 4 หลัก')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      // Step 1: Upload ID card image to Vercel Blob
      const idCardFormData = new FormData()
      idCardFormData.append('file', idCardImage!)

      const idCardUploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: idCardFormData
      })

      if (!idCardUploadResponse.ok) {
        const errorData = await idCardUploadResponse.json()
        throw new Error(errorData.error || 'Failed to upload ID card image')
      }

      const { url: idCardImageUrl } = await idCardUploadResponse.json()

      // Step 2: Upload car image to Vercel Blob
      const carFormData = new FormData()
      carFormData.append('file', carImage!)

      const carUploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: carFormData
      })

      if (!carUploadResponse.ok) {
        const errorData = await carUploadResponse.json()
        throw new Error(errorData.error || 'Failed to upload car image')
      }

      const { url: carImageUrl } = await carUploadResponse.json()

      // Step 3: Submit driver application
      const response = await fetch('/api/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          idCardImageUrl,
          carImageUrl
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit application')
      }

      setSuccess(true)
      
      // Redirect to home page after 3 seconds
      setTimeout(() => {
        router.push('/')
      }, 3000)
    } catch (err) {
      console.error('Registration error:', err)
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสมัคร')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-12 pb-12 text-center">
            <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-3">สมัครสำเร็จ!</h2>
            <p className="text-gray-600 mb-2">
              คำขอสมัครของคุณถูกส่งเรียบร้อยแล้ว
            </p>
            <p className="text-gray-600 mb-6">
              กรุณารอการอนุมัติจากทีมงาน
            </p>
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-gray-500 mt-4">กำลังนำคุณกลับสู่หน้าหลัก...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-600 rounded-full">
              <Car className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">สมัครเป็นคนขับรถ</h1>
          <p className="text-gray-600">กรอกข้อมูลของคุณเพื่อสมัครเป็นคนขับรถกับเรา</p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-xl">
            <CardTitle className="text-2xl">ข้อมูลผู้สมัคร</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-base font-semibold">
                    ชื่อ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="ชื่อ"
                    className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-base font-semibold">
                    นามสกุล <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="นามสกุล"
                    className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Phone Field */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-base font-semibold">
                  เบอร์โทรศัพท์ <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="0812345678"
                  className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  disabled={isSubmitting}
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-base font-semibold">
                  รหัสผ่าน <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    className="h-12 pr-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* LINE ID Field */}
              <div className="space-y-2">
                <Label htmlFor="lineId" className="text-base font-semibold">
                  LINE ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lineId"
                  name="lineId"
                  type="text"
                  value={formData.lineId}
                  onChange={handleInputChange}
                  placeholder="@yourlineid"
                  className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  disabled={isSubmitting}
                />
              </div>

              {/* ID Card Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="idCardImage" className="text-base font-semibold">
                  รูปถ่ายคู่กับบัตรประชาชน <span className="text-red-500">*</span>
                </Label>
                <div className="space-y-3">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                    <input
                      id="idCardImage"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <label
                      htmlFor="idCardImage"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      {idCardImagePreview ? (
                        <div className="relative w-full max-w-sm h-64">
                          <Image
                            src={idCardImagePreview}
                            alt="ID Card Preview"
                            fill
                            className="object-contain rounded-lg"
                          />
                        </div>
                      ) : (
                        <>
                          <Upload className="h-12 w-12 text-gray-400 mb-3" />
                          <p className="text-gray-600 font-medium">คลิกเพื่ออัพโหลดรูปภาพ</p>
                          <p className="text-sm text-gray-500 mt-1">รองรับไฟล์ JPEG, PNG, WebP (ไม่เกิน 10MB)</p>
                        </>
                      )}
                    </label>
                  </div>
                  {idCardImage && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      ✓ {idCardImage.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Car Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="carImage" className="text-base font-semibold">
                  รูปรถ <span className="text-red-500">*</span>
                </Label>
                <div className="space-y-3">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                    <input
                      id="carImage"
                      type="file"
                      accept="image/*"
                      onChange={handleCarImageChange}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <label
                      htmlFor="carImage"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      {carImagePreview ? (
                        <div className="relative w-full max-w-sm h-64">
                          <Image
                            src={carImagePreview}
                            alt="Car Preview"
                            fill
                            className="object-contain rounded-lg"
                          />
                        </div>
                      ) : (
                        <>
                          <Car className="h-12 w-12 text-gray-400 mb-3" />
                          <p className="text-gray-600 font-medium">คลิกเพื่ออัพโหลดรูปรถ</p>
                          <p className="text-sm text-gray-500 mt-1">รองรับไฟล์ JPEG, PNG, WebP (ไม่เกิน 10MB)</p>
                        </>
                      )}
                    </label>
                  </div>
                  {carImage && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      ✓ {carImage.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Car Model and Year Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="carModel" className="text-base font-semibold">
                    รุ่นรถ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="carModel"
                    name="carModel"
                    type="text"
                    value={formData.carModel}
                    onChange={handleInputChange}
                    placeholder="เช่น Toyota Camry"
                    className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="carYear" className="text-base font-semibold">
                    ปีรถ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="carYear"
                    name="carYear"
                    type="text"
                    value={formData.carYear}
                    onChange={handleInputChange}
                    placeholder="เช่น 2023"
                    maxLength={4}
                    className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    กำลังส่งข้อมูล...
                  </>
                ) : (
                  'ส่งคำขอสมัคร'
                )}
              </Button>

              {/* Back to Home */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12"
                onClick={() => router.push('/')}
                disabled={isSubmitting}
              >
                กลับสู่หน้าหลัก
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Info Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>หมายเหตุ:</strong> หลังจากส่งคำขอสมัคร ทีมงานจะตรวจสอบข้อมูลของคุณและแจ้งผลการพิจารณาภายใน 1-3 วันทำการ
          </p>
        </div>
      </div>
    </div>
  )
}
