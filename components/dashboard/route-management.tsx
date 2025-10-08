"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, Plane, Plus, Trash2, DollarSign } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Image from "next/image"

interface Origin {
  id: string
  name: string
  value: string
  icon: string
  active: boolean
  order: number
}

interface Destination {
  id: string
  name: string
  value: string
  originValue: string
  icon: string
  active: boolean
  order: number
}

const carTypes = [
  { id: 'sedan', name: 'Sedan', image: '/camry2.png' },
  { id: 'innova', name: 'Innova', image: '/innova.png' },
  { id: 'fortuner', name: 'Fortuner', image: '/fortune.png' },
  { id: 'van', name: 'Van', image: '/van.png' }
]

export function RouteManagement() {
  const [origins, setOrigins] = useState<Origin[]>([])
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [loading, setLoading] = useState(true)

  // Form states for adding new origin
  const [newOriginName, setNewOriginName] = useState('')
  const [newOriginValue, setNewOriginValue] = useState('')
  const [newOriginIcon, setNewOriginIcon] = useState('plane')

  // Form states for adding new destination
  const [newDestName, setNewDestName] = useState('')
  const [newDestValue, setNewDestValue] = useState('')
  const [newDestOriginValue, setNewDestOriginValue] = useState('')
  const [newDestIcon, setNewDestIcon] = useState('map-pin')

  // Price management states
  const [showPriceModal, setShowPriceModal] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState<{origin: string, destination: string, originName: string, destName: string} | null>(null)
  const [prices, setPrices] = useState({
    sedan: 0,
    innova: 0,
    fortuner: 0,
    van: 0
  })
  const [priceLoading, setPriceLoading] = useState(false)

  useEffect(() => {
    fetchOrigins()
    fetchDestinations()
  }, [])

  const fetchOrigins = async () => {
    try {
      const response = await fetch('/api/origins')
      if (response.ok) {
        const data = await response.json()
        setOrigins(data)
      }
    } catch (error) {
      console.error('Error fetching origins:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDestinations = async () => {
    try {
      const response = await fetch('/api/destinations')
      if (response.ok) {
        const data = await response.json()
        setDestinations(data)
      }
    } catch (error) {
      console.error('Error fetching destinations:', error)
    }
  }

  const handleAddOrigin = async () => {
    if (!newOriginName || !newOriginValue) {
      alert('กรุณากรอกข้อมูลให้ครบ')
      return
    }

    try {
      const response = await fetch('/api/origins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newOriginName,
          value: newOriginValue,
          icon: newOriginIcon
        })
      })

      if (response.ok) {
        setNewOriginName('')
        setNewOriginValue('')
        setNewOriginIcon('plane')
        fetchOrigins()
        alert('เพิ่มต้นทางสำเร็จ')
      }
    } catch (error) {
      console.error('Error adding origin:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleDeleteOrigin = async (id: string) => {
    if (!confirm('คุณต้องการลบต้นทางนี้ใช่หรือไม่?')) return

    try {
      const response = await fetch(`/api/origins?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchOrigins()
        alert('ลบต้นทางสำเร็จ')
      }
    } catch (error) {
      console.error('Error deleting origin:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleAddDestination = async () => {
    if (!newDestName || !newDestValue || !newDestOriginValue) {
      alert('กรุณากรอกข้อมูลให้ครบ')
      return
    }

    try {
      const response = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDestName,
          value: newDestValue,
          originValue: newDestOriginValue,
          icon: newDestIcon
        })
      })

      if (response.ok) {
        setNewDestName('')
        setNewDestValue('')
        setNewDestOriginValue('')
        setNewDestIcon('map-pin')
        fetchDestinations()
        alert('เพิ่มปลายทางสำเร็จ')
      }
    } catch (error) {
      console.error('Error adding destination:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleDeleteDestination = async (id: string) => {
    if (!confirm('คุณต้องการลบปลายทางนี้ใช่หรือไม่?')) return

    try {
      const response = await fetch(`/api/destinations?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchDestinations()
        alert('ลบปลายทางสำเร็จ')
      }
    } catch (error) {
      console.error('Error deleting destination:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  const handleOpenPriceModal = async (dest: Destination) => {
    const origin = origins.find(o => o.value === dest.originValue)
    setSelectedRoute({
      origin: dest.originValue,
      destination: dest.value,
      originName: origin?.name || '',
      destName: dest.name
    })
    setShowPriceModal(true)
    
    // Fetch current prices
    setPriceLoading(true)
    try {
      const response = await fetch(`/api/prices?origin=${dest.originValue}&destination=${dest.value}`)
      if (response.ok) {
        const data = await response.json()
        setPrices(data.prices)
      }
    } catch (error) {
      console.error('Error fetching prices:', error)
    } finally {
      setPriceLoading(false)
    }
  }

  const handleSavePrices = async () => {
    if (!selectedRoute) return

    try {
      const response = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: selectedRoute.origin,
          destination: selectedRoute.destination,
          prices
        })
      })

      if (response.ok) {
        alert('บันทึกราคาสำเร็จ')
        setShowPriceModal(false)
      }
    } catch (error) {
      console.error('Error saving prices:', error)
      alert('เกิดข้อผิดพลาด')
    }
  }

  return (
    <div className="space-y-6">
      {/* Manage Origins */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane className="h-5 w-5" />
            จัดการต้นทาง
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add New Origin Form */}
          <div className="p-4 border rounded-lg space-y-3 bg-gray-50">
            <h4 className="font-semibold text-sm">เพิ่มต้นทางใหม่</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <Label>ชื่อแสดง</Label>
                <Input
                  placeholder="เช่น สุวรรณภูมิ"
                  value={newOriginName}
                  onChange={(e) => setNewOriginName(e.target.value)}
                />
              </div>
              <div>
                <Label>รหัส (Value)</Label>
                <Input
                  placeholder="เช่น suvarnabhumi"
                  value={newOriginValue}
                  onChange={(e) => setNewOriginValue(e.target.value)}
                />
              </div>
              <div>
                <Label>ไอคอน</Label>
                <Select value={newOriginIcon} onValueChange={setNewOriginIcon}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plane">✈️ เครื่องบิน</SelectItem>
                    <SelectItem value="map-pin">📍 พิน</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddOrigin} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  เพิ่ม
                </Button>
              </div>
            </div>
          </div>

          {/* Origins List */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">รายการต้นทาง ({origins.length})</h4>
            {loading ? (
              <p className="text-sm text-gray-500">กำลังโหลด...</p>
            ) : origins.length === 0 ? (
              <p className="text-sm text-gray-500">ยังไม่มีข้อมูล</p>
            ) : (
              <div className="space-y-2">
                {origins.map((origin) => (
                  <div
                    key={origin.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      {origin.icon === 'plane' ? (
                        <Plane className="h-4 w-4 text-blue-600" />
                      ) : (
                        <MapPin className="h-4 w-4 text-blue-600" />
                      )}
                      <div>
                        <p className="font-medium">{origin.name}</p>
                        <p className="text-xs text-gray-500">{origin.value}</p>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteOrigin(origin.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Manage Destinations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            จัดการปลายทาง
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add New Destination Form */}
          <div className="p-4 border rounded-lg space-y-3 bg-gray-50">
            <h4 className="font-semibold text-sm">เพิ่มปลายทางใหม่</h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <Label>ชื่อแสดง</Label>
                <Input
                  placeholder="เช่น พัทยา"
                  value={newDestName}
                  onChange={(e) => setNewDestName(e.target.value)}
                />
              </div>
              <div>
                <Label>รหัส (Value)</Label>
                <Input
                  placeholder="เช่น pattaya"
                  value={newDestValue}
                  onChange={(e) => setNewDestValue(e.target.value)}
                />
              </div>
              <div>
                <Label>สำหรับต้นทาง</Label>
                <Select value={newDestOriginValue} onValueChange={setNewDestOriginValue}>
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกต้นทาง" />
                  </SelectTrigger>
                  <SelectContent>
                    {origins.map((origin) => (
                      <SelectItem key={origin.id} value={origin.value}>
                        {origin.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>ไอคอน</Label>
                <Select value={newDestIcon} onValueChange={setNewDestIcon}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plane">✈️ เครื่องบิน</SelectItem>
                    <SelectItem value="map-pin">📍 พิน</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddDestination} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  เพิ่ม
                </Button>
              </div>
            </div>
          </div>

          {/* Destinations List */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">รายการปลายทาง ({destinations.length})</h4>
            {loading ? (
              <p className="text-sm text-gray-500">กำลังโหลด...</p>
            ) : destinations.length === 0 ? (
              <p className="text-sm text-gray-500">ยังไม่มีข้อมูล</p>
            ) : (
              <div className="space-y-2">
                {destinations.map((dest) => (
                  <div
                    key={dest.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      {dest.icon === 'plane' ? (
                        <Plane className="h-4 w-4 text-red-600" />
                      ) : (
                        <MapPin className="h-4 w-4 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium">{dest.name}</p>
                        <p className="text-xs text-gray-500">
                          {dest.value} (สำหรับ: {origins.find(o => o.value === dest.originValue)?.name || dest.originValue})
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenPriceModal(dest)}
                      >
                        <DollarSign className="h-4 w-4 mr-1" />
                        กำหนดราคา
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteDestination(dest.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Price Management Modal */}
      <Dialog open={showPriceModal} onOpenChange={setShowPriceModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-center">
              กำหนดราคาเส้นทาง: {selectedRoute?.originName} → {selectedRoute?.destName}
            </DialogTitle>
          </DialogHeader>

          {priceLoading ? (
            <div className="py-8 text-center text-gray-500">กำลังโหลด...</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {carTypes.map((car) => (
                  <div key={car.id} className="border rounded-lg p-4 space-y-3">
                    <div className="relative h-32 w-full">
                      <Image
                        src={car.image}
                        alt={car.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <h3 className="font-semibold text-center">{car.name}</h3>
                    <div className="space-y-2">
                      <Label>ราคา (บาท)</Label>
                      <Input
                        type="number"
                        value={prices[car.id as keyof typeof prices]}
                        onChange={(e) => setPrices({
                          ...prices,
                          [car.id]: parseInt(e.target.value) || 0
                        })}
                        placeholder="กรอกราคา"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowPriceModal(false)}
                >
                  ยกเลิก
                </Button>
                <Button onClick={handleSavePrices}>
                  บันทึกราคา
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
