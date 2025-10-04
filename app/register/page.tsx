'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Car, Upload, CheckCircle, AlertCircle, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import Image from 'next/image'

interface CarData {
  id: string
  carImage: File | null
  carImagePreview: string
  carType: string
  carModel: string
  carYear: string
}

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    lineId: ''
  })
  const [idCardImage, setIdCardImage] = useState<File | null>(null)
  const [idCardImagePreview, setIdCardImagePreview] = useState<string>('')
  const [cars, setCars] = useState<CarData[]>([{
    id: crypto.randomUUID(),
    carImage: null,
    carImagePreview: '',
    carType: '',
    carModel: '',
    carYear: ''
  }])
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

  const handleCarImageChange = (carId: string, e: React.ChangeEvent<HTMLInputElement>) => {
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

      setCars(prev => prev.map(car => 
        car.id === carId 
          ? { ...car, carImage: file, carImagePreview: URL.createObjectURL(file) }
          : car
      ))
      setError('')
    }
  }

  const handleCarFieldChange = (carId: string, field: keyof CarData, value: string) => {
    setCars(prev => prev.map(car => 
      car.id === carId ? { ...car, [field]: value } : car
    ))
    setError('')
  }

  const addCar = () => {
    setCars(prev => [...prev, {
      id: crypto.randomUUID(),
      carImage: null,
      carImagePreview: '',
      carType: '',
      carModel: '',
      carYear: ''
    }])
  }

  const removeCar = (carId: string) => {
    if (cars.length > 1) {
      setCars(prev => prev.filter(car => car.id !== carId))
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
    // Validate cars
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i]
      if (!car.carImage) {
        setError(`กรุณาอัพโหลดรูปรถคันที่ ${i + 1}`)
        return false
      }
      if (!car.carType) {
        setError(`กรุณาเลือกประเภทรถคันที่ ${i + 1}`)
        return false
      }
      if (!car.carModel.trim()) {
        setError(`กรุณากรอกรุ่นรถคันที่ ${i + 1}`)
        return false
      }
      if (!car.carYear.trim()) {
        setError(`กรุณากรอกปีรถคันที่ ${i + 1}`)
        return false
      }
      if (!/^[0-9]{4}$/.test(car.carYear)) {
        setError(`ปีรถคันที่ ${i + 1} ต้องเป็นตัวเลข 4 หลัก`)
        return false
      }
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

      // Step 2: Upload all car images to Vercel Blob
      const carImageUrls: string[] = []
      for (const car of cars) {
        const carFormData = new FormData()
        carFormData.append('file', car.carImage!)

        const carUploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: carFormData
        })

        if (!carUploadResponse.ok) {
          const errorData = await carUploadResponse.json()
          throw new Error(errorData.error || 'Failed to upload car image')
        }

        const { url: carImageUrl } = await carUploadResponse.json()
        carImageUrls.push(carImageUrl)
      }

      // Step 3: Prepare car data
      const carsData = cars.map((car, index) => ({
        carImageUrl: carImageUrls[index],
        carType: car.carType,
        carModel: car.carModel,
        carYear: car.carYear
      }))

      // Step 4: Submit driver application
      const response = await fetch('/api/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          idCardImageUrl,
          cars: carsData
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

              {/* Cars Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">
                    ข้อมูลรถ <span className="text-red-500">*</span>
                  </Label>
                  <Button
                    type="button"
                    onClick={addCar}
                    variant="outline"
                    size="sm"
                    className="h-9"
                    disabled={isSubmitting}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    เพิ่มรถ
                  </Button>
                </div>

                {cars.map((car, index) => (
                  <Card key={car.id} className="p-4 bg-gray-50">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-700">รถคันที่ {index + 1}</h3>
                        {cars.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeCar(car.id)}
                            variant="destructive"
                            size="sm"
                            className="h-8"
                            disabled={isSubmitting}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      {/* Car Image Upload */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">รูปรถ</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors bg-white">
                          <input
                            id={`carImage-${car.id}`}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCarImageChange(car.id, e)}
                            className="hidden"
                            disabled={isSubmitting}
                          />
                          <label
                            htmlFor={`carImage-${car.id}`}
                            className="cursor-pointer flex flex-col items-center"
                          >
                            {car.carImagePreview ? (
                              <div className="relative w-full max-w-xs h-48">
                                <Image
                                  src={car.carImagePreview}
                                  alt={`Car ${index + 1} Preview`}
                                  fill
                                  className="object-contain rounded-lg"
                                />
                              </div>
                            ) : (
                              <>
                                <Car className="h-10 w-10 text-gray-400 mb-2" />
                                <p className="text-gray-600 text-sm font-medium">คลิกเพื่ออัพโหลดรูปรถ</p>
                                <p className="text-xs text-gray-500 mt-1">รองรับไฟล์ JPEG, PNG, WebP (ไม่เกิน 10MB)</p>
                              </>
                            )}
                          </label>
                        </div>
                        {car.carImage && (
                          <p className="text-xs text-gray-600 bg-white p-2 rounded">
                            ✓ {car.carImage.name}
                          </p>
                        )}
                      </div>

                      {/* Car Type Dropdown */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">ประเภทรถ</Label>
                        <Select
                          value={car.carType}
                          onValueChange={(value) => handleCarFieldChange(car.id, 'carType', value)}
                          disabled={isSubmitting}
                        >
                          <SelectTrigger className="h-11 w-full bg-white">
                            <SelectValue placeholder="เลือกประเภทรถ" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sedan">Sedan</SelectItem>
                            <SelectItem value="innova">Innova</SelectItem>
                            <SelectItem value="fortuner">Fortuner</SelectItem>
                            <SelectItem value="van">Van</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Car Model and Year */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">รุ่นรถ</Label>
                          <Input
                            type="text"
                            value={car.carModel}
                            onChange={(e) => handleCarFieldChange(car.id, 'carModel', e.target.value)}
                            placeholder="เช่น Toyota Camry"
                            className="h-11 bg-white"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">ปีรถ</Label>
                          <Input
                            type="text"
                            value={car.carYear}
                            onChange={(e) => handleCarFieldChange(car.id, 'carYear', e.target.value)}
                            placeholder="เช่น 2023"
                            maxLength={4}
                            className="h-11 bg-white"
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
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
