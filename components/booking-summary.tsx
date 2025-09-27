"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Receipt, MapPin, Calendar, Car, User } from "lucide-react"

export function BookingSummary() {
  // Mock data - in real app this would come from state management
  const bookingData = {
    route: "สุวรรณภูมิ ⇄ พัทยา",
    vehicle: "SUV",
    date: "15 มีนาคม 2024",
    time: "14:30",
    passengers: 4,
    basePrice: 1200,
    vehicleUpgrade: 300,
    expressway: 150,
    total: 1650,
  }

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">5. สรุปการจอง</h2>
            <p className="text-muted-foreground">ตรวจสอบรายละเอียดก่อนชำระเงิน</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Booking Details */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    รายละเอียดการจอง
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.route}</p>
                      <p className="text-sm text-muted-foreground">เส้นทาง</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Car className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.vehicle}</p>
                      <p className="text-sm text-muted-foreground">ประเภทรถ</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">
                        {bookingData.date} เวลา {bookingData.time}
                      </p>
                      <p className="text-sm text-muted-foreground">วันที่และเวลา</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.passengers} คน</p>
                      <p className="text-sm text-muted-foreground">จำนวนผู้โดยสาร</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Price Breakdown */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>สรุปราคา</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>ค่าเดินทางพื้นฐาน</span>
                    <span>฿{bookingData.basePrice.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>อัพเกรด {bookingData.vehicle}</span>
                    <span>฿{bookingData.vehicleUpgrade.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>ค่าทางด่วน</span>
                    <span>฿{bookingData.expressway.toLocaleString()}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>รวมทั้งสิ้น</span>
                    <span className="text-primary">฿{bookingData.total.toLocaleString()}</span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <Badge variant="secondary" className="w-full justify-center">
                      ราคารวม VAT แล้ว
                    </Badge>
                    <Badge variant="outline" className="w-full justify-center">
                      ไม่มีค่าธรรมเนียมเพิ่มเติม
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
