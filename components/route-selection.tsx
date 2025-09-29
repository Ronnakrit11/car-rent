"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plane, MapPin, Users, Luggage, Star, Check } from "lucide-react"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

const routes = [
  {
    id: "suvarnabhumi-pattaya",
    name: "สุวรรณภูมิ ⇄ พัทยา",
    price: 1200,
    duration: "1.5 ชม.",
    popular: true,
  },
  {
    id: "donmueang-pattaya",
    name: "ดอนเมือง ⇄ พัทยา",
    price: 1400,
    duration: "2 ชม.",
    popular: true,
  },
  {
    id: "bangkok-daily",
    name: "เหมาวัน กรุงเทพฯ",
    price: 2500,
    duration: "8 ชม.",
    popular: false,
  },
]

const vehicles = [
  {
    type: "Sedan",
    passengers: 3,
    luggage: 2,
    price: 0,
    image: "🚗",
  },
  {
    type: "SUV",
    passengers: 6,
    luggage: 4,
    price: 300,
    image: "🚙",
  },
  {
    type: "Van",
    passengers: 9,
    luggage: 6,
    price: 500,
    image: "🚐",
  },
]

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

export function RouteSelection() {
  const { bookingData, updateBookingData } = useBooking()
  const { t } = useLanguage()
  const [selectedRoute, setSelectedRoute] = React.useState("")
  const [selectedVehicle, setSelectedVehicle] = React.useState("")
  const [selectedCar, setSelectedCar] = React.useState("")

  // Update context when selections change
  React.useEffect(() => {
    updateBookingData({
      selectedRoute,
      selectedVehicle,
      selectedCar
    })
  }, [selectedRoute, selectedVehicle, selectedCar, updateBookingData])

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">{t('booking.step1')}</h2>
            <p className="text-muted-foreground">{t('routes.subtitle')}</p>
          </div>

          {/* Route Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t('routes.title')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {routes.map((route) => (
                  <div
                    key={route.id}
                    className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedRoute === route.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedRoute(route.id)}
                  >
                    {route.popular && <Badge className="absolute -top-2 -right-2 bg-orange-500">{t('common.popular')}</Badge>}
                    <div className="text-center">
                      <Plane className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold mb-1">{route.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{route.duration}</p>
                      <p className="text-lg font-bold text-primary">฿{route.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{t('routes.vehicle.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.type}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedVehicle === vehicle.type
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => {
                      setSelectedVehicle(vehicle.type)
                      setSelectedCar("") // Reset car selection when vehicle type changes
                    }}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">{vehicle.image}</div>
                      <h3 className="font-semibold mb-2">{vehicle.type}</h3>
                      <div className="flex justify-center gap-4 mb-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {vehicle.passengers}
                        </div>
                        <div className="flex items-center gap-1">
                          <Luggage className="h-4 w-4" />
                          {vehicle.luggage}
                        </div>
                      </div>
                      {vehicle.price > 0 && <p className="text-sm font-medium text-primary">+฿{vehicle.price}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Car Model Selection - Show only when vehicle type is selected */}
          {selectedVehicle && carModels[selectedVehicle as keyof typeof carModels] && (
            <Card>
              <CardHeader>
                <CardTitle>เลือกรถยนต์ {selectedVehicle}</CardTitle>
                <p className="text-sm text-muted-foreground">เลือกรถยนต์ที่ต้องการสำหรับการเดินทาง</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {carModels[selectedVehicle as keyof typeof carModels].map((car) => (
                    <div
                      key={car.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedCar === car.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedCar(car.id)}
                    >
                      <div className="space-y-3">
                        {/* Car Image */}
                        <div className="w-full h-32 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                          {car.image.startsWith('/') ? (
                            <img 
                              src={car.image} 
                              alt={car.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="text-4xl">
                              {selectedVehicle === "Sedan" && "🚗"}
                              {selectedVehicle === "SUV" && "🚙"}
                              {selectedVehicle === "Van" && "🚐"}
                            </div>
                          )}
                        </div>
                        
                        {/* Car Info */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-lg">{car.name}</h3>
                            {selectedCar === car.id && (
                              <Check className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">ปี {car.year}</p>
                          
                          {/* Rating */}
                          <div className="flex items-center gap-1 mb-3">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{car.rating}</span>
                          </div>
                          
                          {/* Features */}
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-foreground">สิ่งอำนวยความสะดวก:</p>
                            <div className="flex flex-wrap gap-1">
                              {car.features.slice(0, 3).map((feature, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {feature}
                                </Badge>
                              ))}
                              {car.features.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{car.features.length - 3} อื่นๆ
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  )
}
