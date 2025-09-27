"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DatePicker } from "@/components/ui/date-picker"
import { Calendar, Clock, Plane } from "lucide-react"
import { useBooking } from "@/contexts/booking-context"

export function DateTimeSection() {
  const { bookingData, updateBookingData } = useBooking()
  const [pickupDate, setPickupDate] = React.useState<Date>()
  const [pickupTime, setPickupTime] = React.useState("10:00")
  const [flightNo, setFlightNo] = React.useState("")

  // Update context when date/time changes
  React.useEffect(() => {
    updateBookingData({
      selectedDate: pickupDate,
      selectedTime: pickupTime,
      flightNo: flightNo || undefined
    })
  }, [pickupDate, pickupTime, flightNo, updateBookingData])

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">2. ระบุวัน-เวลา & เที่ยวบิน</h2>
            <p className="text-muted-foreground">เลือกวันที่และเวลาที่ต้องการใช้บริการ</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                ข้อมูลการเดินทาง
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    วันที่รับ
                  </Label>
                  <DatePicker date={pickupDate} onDateChange={setPickupDate} placeholder="เลือกวันที่" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickup-time" className="text-sm font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    เวลารับ
                  </Label>
                  <Input 
                    id="pickup-time" 
                    type="time" 
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full" 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="flight-no" className="text-sm font-medium flex items-center gap-2">
                    <Plane className="h-4 w-4" />
                    เที่ยวบิน (ถ้ามี)
                  </Label>
                  <Input
                    id="flight-no"
                    placeholder="เช่น TG123"
                    value={flightNo}
                    onChange={(e) => setFlightNo(e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">ระบบจะดึงเวลาลงจอดอัตโนมัติ</p>
                </div>
              </div>

              {flightNo && (
                <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <Plane className="h-4 w-4 text-primary" />
                    <span className="font-medium">เที่ยวบิน {flightNo}</span>
                    <span className="text-muted-foreground">• กำลังตรวจสอบเวลาลงจอด...</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
