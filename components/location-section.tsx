"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation, MessageSquare } from "lucide-react"

export function LocationSection() {
  const [pickupLocation, setPickupLocation] = React.useState("")
  const [dropoffLocation, setDropoffLocation] = React.useState("")

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">3. ระบุสถานที่รับ-ส่ง</h2>
            <p className="text-muted-foreground">ระบุจุดรับและจุดส่งที่ต้องการ</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pickup Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-green-600" />
                  จุดรับ
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup-search">ค้นหาสถานที่</Label>
                  <div className="relative">
                    <Input
                      id="pickup-search"
                      placeholder="พิมพ์ชื่อสถานที่ หรือที่อยู่"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                    />
                    <Button size="sm" variant="outline" className="absolute right-1 top-1 h-8 bg-transparent">
                      <Navigation className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">รองรับ Google Maps • สามารถปักหมุดได้</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickup-notes">หมายเหตุจุดรับ</Label>
                  <Textarea id="pickup-notes" placeholder="เช่น รอหน้าประตู 3, ใกล้ร้านกาแฟ" rows={3} />
                </div>
              </CardContent>
            </Card>

            {/* Drop-off Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-red-600" />
                  จุดส่ง
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="dropoff-search">ค้นหาสถานที่</Label>
                  <div className="relative">
                    <Input
                      id="dropoff-search"
                      placeholder="พิมพ์ชื่อสถานที่ หรือที่อยู่"
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                    />
                    <Button size="sm" variant="outline" className="absolute right-1 top-1 h-8 bg-transparent">
                      <Navigation className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dropoff-notes">หมายเหตุจุดส่ง</Label>
                  <Textarea id="dropoff-notes" placeholder="เช่น หน้าโรงแรม, ใกล้ลิฟต์" rows={3} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Location Suggestions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-5 w-5" />
                สถานที่ยอดนิยม
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  "Terminal 21 พัทยา",
                  "เซ็นทรัล พัทยา",
                  "วอล์กกิ้งสตรีท",
                  "หาดจอมเทียน",
                  "โรงแรมฮิลตัน",
                  "เทอร์มินอล 21",
                  "สยามพารากอน",
                  "MBK เซ็นเตอร์",
                ].map((location) => (
                  <Button
                    key={location}
                    variant="outline"
                    size="sm"
                    className="text-xs justify-start bg-transparent"
                    onClick={() => setDropoffLocation(location)}
                  >
                    {location}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
