"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plane, MapPin, Users, Luggage, Star, Check } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { CalendarIcon, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

interface Route {
  id: string
  name: string
  price: number
  duration: string
  popular: boolean
  active: boolean
}

interface Vehicle {
  id: string
  type: string
  passengers: number
  luggage: number
  pricePerDay: number
  active: boolean
  cars: Car[]
}

interface Car {
  id: string
  name: string
  year: string
  features: string[]
  image: string | null
  rating: number
  active: boolean
}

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
  const [routes, setRoutes] = React.useState<Route[]>([])
  const [vehicles, setVehicles] = React.useState<Vehicle[]>([])
  const [loading, setLoading] = React.useState(true)
  const [vehiclesLoading, setVehiclesLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch routes
        const routesResponse = await fetch('/api/routes')
        if (routesResponse.ok) {
          const routesData = await routesResponse.json()
          setRoutes(routesData)
        }

        // Fetch vehicles
        const vehiclesResponse = await fetch('/api/vehicles')
        if (vehiclesResponse.ok) {
          const vehiclesData = await vehiclesResponse.json()
          setVehicles(vehiclesData)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
        setVehiclesLoading(false)
      }
    }

    fetchData()
  }, [])
  const [selectedRoute, setSelectedRoute] = React.useState("")
  const [selectedVehicle, setSelectedVehicle] = React.useState("")
  const [selectedCar, setSelectedCar] = React.useState("")
  const [selectedDate, setSelectedDate] = React.useState<Date>()
  const [selectedTime, setSelectedTime] = React.useState("")
  const [selectedOrigin, setSelectedOrigin] = React.useState("")
  const [selectedDestination, setSelectedDestination] = React.useState("")

  // Update context when selections change
  React.useEffect(() => {
    updateBookingData({
      selectedRoute,
      selectedVehicle,
      selectedCar,
      selectedDate,
      selectedTime
    })
  }, [selectedRoute, selectedVehicle, selectedCar, selectedDate, selectedTime, updateBookingData])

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
            <CardContent className="space-y-6">
              {/* Origin Selection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <span>ต้นทาง</span>
                </div>
                <Select value={selectedOrigin} onValueChange={(value) => {
                  setSelectedOrigin(value)
                  setSelectedDestination("") // Clear destination when origin changes
                }}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="เลือกจุดต้นทาง" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="suvarnabhumi">
                      <div className="flex items-center gap-2">
                        <Plane className="h-4 w-4" />
                        <span>สุวรรณภูมิ</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="donmueang">
                      <div className="flex items-center gap-2">
                        <Plane className="h-4 w-4" />
                        <span>ดอนเมือง</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="samutprakarn-thonglor-sukhumvit">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>สมุทรปราการ ทองหล่อ สุขุมวิท ละแวกเดียวกัน</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="donmueang-jaengwattana-bangkhen-charoennakorn">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>ดอนเมือง แจ้งวัฒนะ บางเขน เจริญนคร</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="suvarnabhumi-donmueang">
                      <div className="flex items-center gap-2">
                        <Plane className="h-4 w-4" />
                        <span>สุวรรณภูมิ ดอนเมือง</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                
                {/* Location Type Selection */}
                <div className="flex gap-4 mt-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="origin-type" value="airport" className="w-4 h-4" defaultChecked />
                    <Plane className="h-4 w-4" />
                    <span>สนามบิน</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="origin-type" value="hotel" className="w-4 h-4" />
                    <span>🏨</span>
                    <span>โรงแรม</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="origin-type" value="other" className="w-4 h-4" />
                    <span>อื่นๆ</span>
                  </label>
                </div>
              </div>

              {/* Destination Selection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center">
                    <MapPin className="w-2 h-2 text-white" />
                  </div>
                  <span>ปลายทาง</span>
                </div>
                <Select value={selectedDestination} onValueChange={setSelectedDestination}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="เลือกจุดปลายทาง" />
                  </SelectTrigger>
                  <SelectContent>
                    {!selectedOrigin ? (
                      <SelectItem value="no-origin" disabled>
                        <span className="text-muted-foreground">กรุณาเลือกต้นทางก่อน</span>
                      </SelectItem>
                    ) : selectedOrigin === "suvarnabhumi" ? (
                      <>
                        <SelectItem value="pattaya">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>พัทยา</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="banphe-huahin">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>ท่าเรือบ้านเพ หัวหิน</span>
                          </div>
                        </SelectItem>
                      </>
                    ) : selectedOrigin === "donmueang" ? (
                      <>
                        <SelectItem value="pattaya-jaengwattana-bangkhen-charoennakorn">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>พัทยา แจ้งวัฒนะ บางเขน เจริญนคร</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="pattaya">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>พัทยา</span>
                          </div>
                        </SelectItem>
                      </>
                    ) : selectedOrigin === "samutprakarn-thonglor-sukhumvit" ? (
                      <>
                        <SelectItem value="pattaya">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>พัทยา</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="banphe-huahin">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>ท่าเรือบ้านเพ หัวหิน</span>
                          </div>
                        </SelectItem>
                      </>
                    ) : selectedOrigin === "donmueang-jaengwattana-bangkhen-charoennakorn" ? (
                      <>
                        <SelectItem value="pattaya">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>พัทยา</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="banphe-port">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>ท่าเรือบ้านเพ</span>
                          </div>
                        </SelectItem>
                      </>
                    ) : selectedOrigin === "suvarnabhumi-donmueang" ? (
                      <>
                        <SelectItem value="in-city">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>ในเมือง</span>
                          </div>
                        </SelectItem>
                      </>
                    ) : (
                      <SelectItem value="no-destinations" disabled>
                        <span className="text-muted-foreground">ไม่มีปลายทางสำหรับต้นทางนี้</span>
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                
                {/* Location Type Selection */}
                <div className="flex gap-4 mt-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="dest-type" value="airport" className="w-4 h-4" defaultChecked />
                    <Plane className="h-4 w-4" />
                    <span>สนามบิน</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="dest-type" value="hotel" className="w-4 h-4" />
                    <span>🏨</span>
                    <span>โรงแรม</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="dest-type" value="other" className="w-4 h-4" />
                    <span>อื่นๆ</span>
                  </label>
                </div>
              </div>

              {/* Date and Time Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !selectedDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : <span>เลือกวันที่</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        initialFocus
                        disabled={(date) =>
                          date < new Date() || date < new Date("1900-01-01")
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="เลือกเวลา" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0')
                        return (
                          <SelectItem key={`${hour}:00`} value={`${hour}:00`}>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              {hour}:00
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{t('routes.vehicle.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              {vehiclesLoading ? (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p>กำลังโหลดรถ...</p>
                </div>
              ) : vehicles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>ไม่พบรถที่ใช้งานได้</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {vehicles.map((vehicle: Vehicle) => {
                    const vehicleIcon = vehicle.type === 'Sedan' ? '🚗' : vehicle.type === 'SUV' ? '🚙' : '🚐'
                    return (
                      <div
                        key={vehicle.id}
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
                          <div className="text-4xl mb-2">{vehicleIcon}</div>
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
                          {vehicle.pricePerDay > 0 && <p className="text-sm font-medium text-primary">+฿{vehicle.pricePerDay}</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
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
