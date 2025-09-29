"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Receipt, MapPin, Calendar, Car, User, Star } from "lucide-react"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

// Car models data (same as in route-selection.tsx)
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

export function BookingSummary() {
  const { bookingData: contextData } = useBooking()
  const { t } = useLanguage()
  
  // Get selected route data
  const selectedRouteData = routes.find(route => route.id === contextData.selectedRoute)
  
  // Get selected car data
  const selectedCarData = contextData.selectedVehicle && contextData.selectedCar 
    ? carModels[contextData.selectedVehicle as keyof typeof carModels]?.find(car => car.id === contextData.selectedCar)
    : null

  // Format date for display
  const formatDate = (date: Date | undefined) => {
    if (!date) return t('summary.select.date')
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
    
    return date.toLocaleDateString('th-TH', options)
  }

  // Format time for display
  const formatTime = (time: string | undefined) => {
    if (!time) return t('summary.select.time')
    return time
  }

  // Booking data using real context data
  const bookingData = {
    route: selectedRouteData?.name || t('summary.select.route'),
    vehicle: contextData.selectedVehicle || t('summary.select.vehicle'),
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

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">{t('booking.step5')}</h2>
            <p className="text-muted-foreground">{t('summary.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Booking Details */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    {t('summary.details')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.route}</p>
                      <p className="text-sm text-muted-foreground">{t('summary.route')}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Car className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.vehicle}</p>
                      <p className="text-sm text-muted-foreground">{t('summary.vehicle.type')}</p>
                    </div>
                  </div>

                  {/* Selected Car Details */}
                  {bookingData.selectedCar && (
                    <div className="border rounded-lg p-4 bg-muted/30">
                      <div className="flex items-start gap-4">
                        {/* Car Image */}
                        <div className="w-20 h-16 bg-muted rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                          {bookingData.selectedCar.image.startsWith('/') ? (
                            <img 
                              src={bookingData.selectedCar.image} 
                              alt={bookingData.selectedCar.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="text-2xl">
                              {bookingData.vehicle === "Sedan" && "🚗"}
                              {bookingData.vehicle === "SUV" && "🚙"}
                              {bookingData.vehicle === "Van" && "🚐"}
                            </div>
                          )}
                        </div>
                        
                        {/* Car Info */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold">{bookingData.selectedCar.name}</h4>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs font-medium">{bookingData.selectedCar.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">ปี {bookingData.selectedCar.year}</p>
                          
                          {/* Features */}
                          <div className="flex flex-wrap gap-1">
                            {bookingData.selectedCar.features.slice(0, 3).map((feature, index) => (
                              <Badge key={index} variant="secondary" className="text-xs px-2 py-0">
                                {feature}
                              </Badge>
                            ))}
                            {bookingData.selectedCar.features.length > 3 && (
                              <Badge variant="outline" className="text-xs px-2 py-0">
                                +{bookingData.selectedCar.features.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">
                        {bookingData.date} {bookingData.time}
                      </p>
                      <p className="text-sm text-muted-foreground">{t('summary.datetime')}</p>
                      {bookingData.flightNo && (
                        <p className="text-sm text-primary mt-1">
                          {t('datetime.flight')}: {bookingData.flightNo}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{bookingData.passengers}</p>
                      <p className="text-sm text-muted-foreground">{t('summary.passengers')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Price Breakdown */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>{t('summary.pricing')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>{t('summary.base.price')}</span>
                    <span>฿{bookingData.basePrice.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>{t('summary.vehicle.upgrade')} {bookingData.vehicle}</span>
                    <span>฿{bookingData.vehicleUpgrade.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>{t('summary.expressway')}</span>
                    <span>฿{bookingData.expressway.toLocaleString()}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>{t('summary.total')}</span>
                    <span className="text-primary">฿{bookingData.total.toLocaleString()}</span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <Badge variant="secondary" className="w-full justify-center">
                      {t('summary.vat.included')}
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
