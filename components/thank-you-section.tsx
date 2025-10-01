"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  CheckCircle, 
  Download, 
  MessageCircle, 
  Phone, 
  MapPin, 
  Calendar, 
  Car, 
  User, 
  Star,
  Receipt,
  Clock
} from "lucide-react"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

// Car models data (same as in booking-summary.tsx)
const carModels = {
  Sedan: [
    {
      id: "toyota-camry",
      name: "Toyota Camry",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi"],
      image: "/camry2.png",
      rating: 4.8,
    },
    {
      id: "honda-accord",
      name: "Honda Accord",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/accord.png",
      rating: 4.7,
    },
    {
      id: "nissan-altima",
      name: "Nissan Altima",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "Bluetooth", "GPS"],
      image: "/nissanat.jpg",
      rating: 4.6,
    },
  ],
  SUV: [
    {
      id: "toyota-fortuner",
      name: "Toyota Fortuner",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "WiFi", "กระจกฟิล์ม"],
      image: "/Fortuner.jpg",
      rating: 4.9,
    },
    {
      id: "ford-everest",
      name: "Ford Everest",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "Android Auto"],
      image: "/ford.png",
      rating: 4.8,
    },
    {
      id: "isuzu-mu-x",
      name: "Isuzu MU-X",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/mux.png",
      rating: 4.7,
    },
  ],
  Van: [
    {
      id: "toyota-hiace",
      name: "Toyota Hiace",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะนั่งสบาย", "GPS", "WiFi", "ที่วางกระเป๋า"],
      image: "/hiace.webp",
      rating: 4.8,
    },
    {
      id: "hyundai-h1",
      name: "Hyundai H1",
      year: "2023",
      features: ["เครื่องปรับอากาศ", "เบาะหนัง", "GPS", "Android Auto", "โต๊ะพับได้"],
      image: "/Hyundai.jpg",
      rating: 4.9,
    },
    {
      id: "nissan-urvan",
      name: "Nissan Urvan",
      year: "2022",
      features: ["เครื่องปรับอากาศ", "เบาะผ้า", "GPS", "USB Charger"],
      image: "/NissanUrvan.png",
      rating: 4.6,
    },
  ],
}

const routes = [
  {
    id: "suvarnabhumi-pattaya",
    name: "สุวรรณภูมิ ⇄ พัทยา",
    price: 1200,
    duration: "1.5 ชม.",
  },
  {
    id: "donmueang-pattaya",
    name: "ดอนเมือง ⇄ พัทยา",
    price: 1400,
    duration: "2 ชม.",
  },
  {
    id: "bangkok-daily",
    name: "เหมาวัน กรุงเทพฯ",
    price: 2500,
    duration: "8 ชม.",
  },
]

interface ThankYouSectionProps {
  bookingId?: string
  paymentMethod?: string
  transactionId?: string
  onNewBooking?: () => void
}

export function ThankYouSection({ 
  bookingId = "BK" + Date.now().toString().slice(-6),
  paymentMethod = "PromptPay",
  transactionId = "TXN" + Date.now().toString().slice(-8),
  onNewBooking
}: ThankYouSectionProps) {
  const { bookingData: contextData, updateBookingData } = useBooking()

  const handleNewBooking = () => {
    // Reset booking data for new booking
    updateBookingData({
      selectedRoute: "",
      selectedVehicle: "",
      selectedCar: "",
      selectedDate: undefined,
      selectedTime: undefined,
      flightNo: undefined,
      passengers: undefined,
      customerName: undefined,
      customerEmail: undefined,
      paymentCompleted: false,
      bookingId: undefined,
      paymentMethod: undefined,
      transactionId: undefined
    })
    
    if (onNewBooking) {
      onNewBooking()
    }
  }
  
  // Get selected route data
  const selectedRouteData = routes.find(route => route.id === contextData.selectedRoute)
  
  // Get selected car data
  const selectedCarData = contextData.selectedVehicle && contextData.selectedCar 
    ? carModels[contextData.selectedVehicle as keyof typeof carModels]?.find(car => car.id === contextData.selectedCar)
    : null

  // Format date for display
  const formatDate = (date: Date | undefined) => {
    if (!date) return "ไม่ระบุ"
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    }
    
    return date.toLocaleDateString('th-TH', options)
  }

  // Format time for display
  const formatTime = (time: string | undefined) => {
    if (!time) return "ไม่ระบุ"
    return time
  }

  // Booking data using real context data
  const bookingData = {
    route: selectedRouteData?.name || "ไม่ระบุเส้นทาง",
    vehicle: contextData.selectedVehicle || "ไม่ระบุประเภทรถ",
    selectedCar: selectedCarData,
    date: formatDate(contextData.selectedDate),
    time: formatTime(contextData.selectedTime),
    flightNo: contextData.flightNo,
    passengers: contextData.passengers || 4,
    basePrice: selectedRouteData?.price || 1200,
    vehicleUpgrade: 300,
    expressway: 150,
    total: (selectedRouteData?.price || 1200) + 300 + 150,
  }

  const currentDate = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <section 
      id="thank-you-section" 
      className="py-12 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 min-h-screen scroll-mt-4"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-2">ขอบคุณสำหรับการจอง!</h1>
            <p className="text-lg text-muted-foreground">การจองของท่านได้รับการยืนยันเรียบร้อยแล้ว</p>
            <p className="text-sm text-muted-foreground mt-2">วันที่ชำระเงิน: {currentDate}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Booking Confirmation Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Booking ID Card */}
              <Card className="border-green-200 dark:border-green-800">
                <CardHeader className="bg-green-50 dark:bg-green-900/20">
                  <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
                    <Receipt className="h-5 w-5" />
                    รหัสการจอง
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary mb-2">{bookingId}</p>
                    <p className="text-sm text-muted-foreground">กรุณาเก็บรหัสนี้ไว้สำหรับการติดต่อ</p>
                  </div>
                </CardContent>
              </Card>

              {/* Trip Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    รายละเอียดการเดินทาง
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{bookingData.route}</p>
                        <p className="text-sm text-muted-foreground">เส้นทาง</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{bookingData.date}</p>
                        <p className="text-sm text-muted-foreground">วันที่เดินทาง</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{bookingData.time}</p>
                        <p className="text-sm text-muted-foreground">เวลารับ</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{bookingData.passengers} คน</p>
                        <p className="text-sm text-muted-foreground">จำนวนผู้โดยสาร</p>
                      </div>
                    </div>
                  </div>

                  {bookingData.flightNo && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        เที่ยวบิน: {bookingData.flightNo}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Vehicle Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Car className="h-5 w-5" />
                    รถที่จอง
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Car className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.vehicle}</p>
                      <p className="text-sm text-muted-foreground">ประเภทรถ</p>
                    </div>
                  </div>

                  {/* Selected Car Details */}
                  {bookingData.selectedCar && (
                    <div className="border rounded-lg p-4 bg-muted/30">
                      <div className="flex items-start gap-4">
                        {/* Car Image */}
                        <div className="w-24 h-20 bg-muted rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                          {bookingData.selectedCar.image.startsWith('/') ? (
                            <img 
                              src={bookingData.selectedCar.image} 
                              alt={bookingData.selectedCar.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="text-3xl">
                              {bookingData.vehicle === "Sedan" && "🚗"}
                              {bookingData.vehicle === "SUV" && "🚙"}
                              {bookingData.vehicle === "Van" && "🚐"}
                            </div>
                          )}
                        </div>
                        
                        {/* Car Info */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-lg">{bookingData.selectedCar.name}</h4>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{bookingData.selectedCar.rating}</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">ปี {bookingData.selectedCar.year}</p>
                          
                          {/* Features */}
                          <div className="flex flex-wrap gap-2">
                            {bookingData.selectedCar.features.map((feature, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Payment Summary & Next Steps */}
            <div className="space-y-6">
              {/* Payment Summary */}
              <Card className="border-blue-200 dark:border-blue-800">
                <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
                  <CardTitle className="text-blue-800 dark:text-blue-200">สรุปการชำระเงิน</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-3">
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
                    <span>ยอดที่ชำระ</span>
                    <span className="text-green-600">฿{bookingData.total.toLocaleString()}</span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">วิธีชำระเงิน:</span>
                      <span className="font-medium">{paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">รหัสธุรกรรม:</span>
                      <span className="font-medium">{transactionId}</span>
                    </div>
                  </div>

                  <Badge variant="secondary" className="w-full justify-center mt-4">
                    ✅ ชำระเงินสำเร็จ
                  </Badge>
                </CardContent>
              </Card>

              {/* Next Steps */}
              <Card>
                <CardHeader>
                  <CardTitle>ขั้นตอนต่อไป</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">1</div>
                      <div>
                        <p className="font-medium">รอการยืนยันจากทีมงาน</p>
                        <p className="text-sm text-muted-foreground">ภายใน 30 นาที</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">2</div>
                      <div>
                        <p className="font-medium">ได้รับ EMAIL ยืนยัน</p>
                        <p className="text-sm text-muted-foreground">พร้อมรายละเอียดคนขับ</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">3</div>
                      <div>
                        <p className="font-medium">เตรียมตัวเดินทาง</p>
                        <p className="text-sm text-muted-foreground">ตามวันเวลาที่จอง</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      ดาวน์โหลดใบจอง PDF
                    </Button>
                    
                    <Button className="w-full" variant="outline">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      แชทกับทีมงาน
                    </Button>
                    
                    <Button className="w-full" variant="outline">
                      <Phone className="h-4 w-4 mr-2" />
                      โทรติดต่อ 096-254-6241
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Important Notes */}
              <Card className="border-orange-200 dark:border-orange-800">
                <CardHeader className="bg-orange-50 dark:bg-orange-900/20">
                  <CardTitle className="text-orange-800 dark:text-orange-200 text-sm">ข้อมูลสำคัญ</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-2 text-sm">
                    <p>• กรุณามาถึงจุดรับก่อนเวลา 15 นาที</p>
                    <p>• ยกเลิกฟรี 24 ชั่วโมงก่อนเดินทาง</p>
                    <p>• ติดต่อทีมงานหากมีการเปลี่ยนแปลง</p>
                    <p>• เก็บรหัสการจองไว้สำหรับการติดต่อ</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* New Booking Button */}
          <div className="text-center mt-8">
            <Button 
              onClick={handleNewBooking}
              size="lg"
              className="px-8"
            >
              จองใหม่อีกครั้ง
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
