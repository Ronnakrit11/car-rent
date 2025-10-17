"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Plane, MapPin, Users, Luggage, Star, Check, Building2 } from "lucide-react"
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { format } from "date-fns"
import { CalendarIcon, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"
import { useRouter } from 'next/navigation'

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

// Helper functions to get display names (moved inside component to access t function)

export function RouteSelection() {
  const { bookingData, updateBookingData } = useBooking()
  const { t, language } = useLanguage()
  const router = useRouter()
  
  // Helper function to get localized name
  // Tries to get translation from language context first, then falls back to Thai name from database
  const getLocalizedName = (item: any) => {
    if (!item) return ''
    
    // If item has a value field, try to get translation using it as a key
    if (item.value) {
      const translationKey = `location.${item.value}`
      const translated = t(translationKey)
      
      // If translation exists (not returning the key itself), use it
      if (translated !== translationKey) {
        return translated
      }
    }
    
    // Fallback to Thai name from database
    return item.name || ''
  }
  const [routes, setRoutes] = React.useState<Route[]>([])
  const [vehicles, setVehicles] = React.useState<Vehicle[]>([])
  const [loading, setLoading] = React.useState(true)
  const [vehiclesLoading, setVehiclesLoading] = React.useState(true)
  const [dynamicPrices, setDynamicPrices] = React.useState({
    sedan: 1000,
    innova: 1200,
    fortuner: 1400,
    van: 1900
  })
  const [selectedRoute, setSelectedRoute] = React.useState("")
  const [selectedVehicle, setSelectedVehicle] = React.useState("")
  const [selectedCar, setSelectedCar] = React.useState("")
  const [selectedDate, setSelectedDate] = React.useState<Date>()
  const [selectedTime, setSelectedTime] = React.useState("")
  const [selectedOrigin, setSelectedOrigin] = React.useState("")
  const [selectedDestination, setSelectedDestination] = React.useState("")
  const [showPriceModal, setShowPriceModal] = React.useState(false)
  const [selectedCarType, setSelectedCarType] = React.useState("")
  const [originType, setOriginType] = React.useState("")
  const [destType, setDestType] = React.useState("")
  const [originPlace, setOriginPlace] = React.useState("")
  const [destinationPlace, setDestinationPlace] = React.useState("")
  const [originFlightNumber, setOriginFlightNumber] = React.useState("")
  const [destinationFlightNumber, setDestinationFlightNumber] = React.useState("")
  const [originRoomNumber, setOriginRoomNumber] = React.useState("")
  const [serviceType, setServiceType] = React.useState<"transfer" | "daily">("transfer")
  const [selectedProvince, setSelectedProvince] = React.useState("")

  // API Data
  const [apiOrigins, setApiOrigins] = React.useState<any[]>([])
  const [apiDestinations, setApiDestinations] = React.useState<any[]>([])
  const [originsLoading, setOriginsLoading] = React.useState(true)

  // Provinces for daily rental
  const [provinces, setProvinces] = React.useState<any[]>([])
  const [provincesLoading, setProvincesLoading] = React.useState(true)
  const [showProvinceModal, setShowProvinceModal] = React.useState(false)
  const [selectedProvinceData, setSelectedProvinceData] = React.useState<any>(null)

  // Fetch origins, destinations, and provinces from API
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [originsRes, destinsRes, provincesRes] = await Promise.all([
          fetch('/api/origins'),
          fetch('/api/destinations'),
          fetch('/api/provinces')
        ])
        
        if (originsRes.ok) {
          const originsData = await originsRes.json()
          setApiOrigins(originsData)
        }
        
        if (destinsRes.ok) {
          const destinsData = await destinsRes.json()
          setApiDestinations(destinsData)
        }
        
        if (provincesRes.ok) {
          const provincesData = await provincesRes.json()
          setProvinces(provincesData)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setOriginsLoading(false)
        setProvincesLoading(false)
      }
    }

    fetchData()
  }, [])

  // Auto-fill airport names when selecting airport type (except for Bangkok which uses dropdown)
  React.useEffect(() => {
    if (originType === "airport" && selectedOrigin && selectedOrigin !== "bangkok") {
      switch (selectedOrigin) {
        case "suvarnabhumi":
          setOriginPlace("สนามบินสุวรรณภูมิ")
          break
        case "donmueang":
          setOriginPlace("สนามบินดอนเมือง")
          break
        case "suvarnabhumi-donmueang":
          setOriginPlace("สนามบินสุวรรณภูมิ / สนามบินดอนเมือง")
          break
        default:
          break
      }
    } else if (originType !== "airport") {
      // Clear when not airport type
      if (originPlace.includes("สนามบิน")) {
        setOriginPlace("")
      }
    } else if (originType === "airport" && selectedOrigin === "bangkok" && !originPlace) {
      // Clear the field when switching to Bangkok airport mode to show dropdown
      setOriginPlace("")
    }
  }, [originType, selectedOrigin])

  React.useEffect(() => {
    if (destType === "airport" && selectedDestination && selectedDestination !== "bangkok") {
      switch (selectedDestination) {
        case "suvarnabhumi":
          setDestinationPlace("สนามบินสุวรรณภูมิ")
          break
        case "donmueang":
          setDestinationPlace("สนามบินดอนเมือง")
          break
        case "suvarnabhumi-donmueang":
          setDestinationPlace("สนามบินสุวรรณภูมิ / สนามบินดอนเมือง")
          break
        default:
          break
      }
    } else if (destType !== "airport") {
      // Clear when not airport type
      if (destinationPlace.includes("สนามบิน")) {
        setDestinationPlace("")
      }
    } else if (destType === "airport" && selectedDestination === "bangkok" && !destinationPlace) {
      // Clear the field when switching to Bangkok airport mode to show dropdown
      setDestinationPlace("")
    }
  }, [destType, selectedDestination])

  // Helper functions to get display names with translation
  const getOriginDisplayName = (origin: string) => {
    switch (origin) {
      case "suvarnabhumi": return t('location.suvarnabhumi')
      case "donmueang": return t('location.donmueang')
      case "samutprakarn-thonglor-sukhumvit": return t('location.samutprakarn')
      case "donmueang-jaengwattana-bangkhen-charoennakorn": return t('location.donmueang-jaengwattana')
      case "suvarnabhumi-donmueang": return t('location.suvarnabhumi-donmueang')
      default: return t('routes.origin')
    }
  }

  const getDestinationDisplayName = (destination: string) => {
    switch (destination) {
      case "pattaya": return t('location.pattaya')
      case "banphe-huahin": return t('location.banphe-huahin')
      case "pattaya-jaengwattana-bangkhen-charoennakorn": return t('location.pattaya-jaengwattana')
      case "banphe-port": return t('location.banphe-port')
      case "in-city": return t('location.in-city')
      default: return t('routes.destination')
    }
  }
  const [customerInfo, setCustomerInfo] = React.useState({
    name: "",
    surname: "",
    tel: "",
    email: ""
  })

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


  // Fetch dynamic prices when route changes
  React.useEffect(() => {
    // Fetch prices for ANY selected origin and destination
    if (selectedOrigin && selectedDestination) {
      fetchDynamicPrices()
    }
  }, [selectedOrigin, selectedDestination])

  const fetchDynamicPrices = async () => {
    try {
      const response = await fetch(`/api/prices?origin=${selectedOrigin}&destination=${selectedDestination}`)
      if (response.ok) {
        const data = await response.json()
        setDynamicPrices(data.prices)
      }
    } catch (error) {
      console.error('Error fetching dynamic prices:', error)
    }
  }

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
    <section className="-mt-16 pb-12 relative z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Route Selection */}
          <Card className="mb-8 rounded-2xl shadow-lg border-0 bg-white/95 backdrop-blur-sm">
            <CardHeader className="pb-0">
              <CardTitle className="flex items-center gap-3 mb-4">
                <span className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="h-4 w-4" />
                </span>
                {serviceType === "transfer" ? t('routes.service.transfer') : t('routes.service.daily')}
              </CardTitle>
              
              {/* Service Type Tabs */}
              <div className="flex gap-2 border-b">
                <button
                  type="button"
                  onClick={() => {
                    setServiceType("transfer")
                    setSelectedProvince("")
                  }}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-all relative",
                    serviceType === "transfer"
                      ? "text-blue-600"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  {t('routes.service.transfer')}
                  {serviceType === "transfer" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    console.log('Switching to daily mode')
                    setServiceType("daily")
                    setSelectedOrigin("")
                    setSelectedDestination("")
                    setSelectedTime("")
                  }}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-all relative",
                    serviceType === "daily"
                      ? "text-blue-600"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  {t('routes.service.daily')}
                  {serviceType === "daily" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {serviceType === "transfer" ? (
                <>
              {/* Transfer Mode: Origin & Destination */}
              {/* Origin Selection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <span>{t('routes.origin')}</span>
                </div>
                <Select value={selectedOrigin} onValueChange={(value) => {
                  setSelectedOrigin(value)
                  setSelectedDestination("") // Clear destination when origin changes
                }}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('routes.select.origin')} />
                  </SelectTrigger>
                  <SelectContent>
                    {originsLoading ? (
                      <div className="p-2 text-center text-sm text-gray-500">กำลังโหลด...</div>
                    ) : apiOrigins.length === 0 ? (
                      <div className="p-2 text-center text-sm text-gray-500">
                        ยังไม่มีข้อมูลต้นทาง
                      </div>
                    ) : (
                      apiOrigins.map((origin) => (
                        <SelectItem key={origin.id} value={origin.value}>
                          <div className="flex items-center gap-2">
                            {origin.icon === 'plane' ? (
                              <Plane className="h-4 w-4" />
                            ) : (
                              <MapPin className="h-4 w-4" />
                            )}
                            <span>{getLocalizedName(origin)}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {/* Location Type Selection (checkbox style) */}
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="origin-airport" 
                      checked={originType === "airport"}
                      onCheckedChange={(checked) => setOriginType(checked ? "airport" : "")}
                    />
                    <label
                      htmlFor="origin-airport"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plane className="h-4 w-4" />
                      {t('routes.location.airport')}
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="origin-hotel" 
                      checked={originType === "hotel"}
                      onCheckedChange={(checked) => setOriginType(checked ? "hotel" : "")}
                    />
                    <label
                      htmlFor="origin-hotel"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Building2 className="h-4 w-4" />
                      {t('routes.location.hotel')}
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="origin-other" 
                      checked={originType === "other"}
                      onCheckedChange={(checked) => setOriginType(checked ? "other" : "")}
                    />
                    <label
                      htmlFor="origin-other"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {t('routes.location.other')}
                    </label>
                  </div>
                </div>
                
                {/* Place Input */}
                <div className="mt-3 space-y-3">
                  {/* Show airport dropdown for Bangkok when airport is selected */}
                  {originType === "airport" && selectedOrigin === "bangkok" ? (
                    <Select value={originPlace} onValueChange={setOriginPlace}>
                      <SelectTrigger className="w-full text-base h-10">
                        <SelectValue placeholder={t('location.airport.select')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={t('location.airport.donmueang')}>
                          <div className="flex items-center gap-2">
                            <Plane className="h-4 w-4" />
                            <span>{t('location.airport.donmueang')}</span>
                          </div>
                        </SelectItem>
                        <SelectItem value={t('location.airport.suvarnabhumi')}>
                          <div className="flex items-center gap-2">
                            <Plane className="h-4 w-4" />
                            <span>{t('location.airport.suvarnabhumi')}</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      placeholder={t('location.search.placeholder')}
                      value={originPlace}
                      onChange={(e) => setOriginPlace(e.target.value)}
                      className="w-full text-base h-10"
                    />
                  )}
                  {originType === "airport" && (
                    <Input
                      placeholder={t('datetime.flight')}
                      value={originFlightNumber}
                      onChange={(e) => setOriginFlightNumber(e.target.value)}
                      className="w-full text-base h-10"
                    />
                  )}
                  {originType === "hotel" && (
                    <Input
                      placeholder="เลขห้อง (ถ้ามี)"
                      value={originRoomNumber}
                      onChange={(e) => setOriginRoomNumber(e.target.value)}
                      className="w-full text-base h-10"
                    />
                  )}
                </div>
              </div>

              {/* Destination Selection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center">
                    <MapPin className="w-2 h-2 text-white" />
                  </div>
                  <span>{t('routes.destination')}</span>
                </div>
                <Select value={selectedDestination} onValueChange={setSelectedDestination}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('routes.select.destination')} />
                  </SelectTrigger>
                  <SelectContent>
                    {originsLoading ? (
                      <div className="p-2 text-center text-sm text-gray-500">กำลังโหลด...</div>
                    ) : !selectedOrigin ? (
                      <div className="p-2 text-center text-sm text-gray-500">
                        กรุณาเลือกต้นทางก่อน
                      </div>
                    ) : apiDestinations.filter(d => d.originValue === selectedOrigin).length === 0 ? (
                      <div className="p-2 text-center text-sm text-gray-500">
                        ยังไม่มีข้อมูลปลายทางสำหรับต้นทางนี้
                      </div>
                    ) : (
                      apiDestinations
                        .filter(dest => dest.originValue === selectedOrigin)
                        .map((dest) => (
                          <SelectItem key={dest.id} value={dest.value}>
                            <div className="flex items-center gap-2">
                              {dest.icon === 'plane' ? (
                                <Plane className="h-4 w-4" />
                              ) : (
                                <MapPin className="h-4 w-4" />
                              )}
                              <span>{getLocalizedName(dest)}</span>
                            </div>
                          </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
                {/* Location Type Selection (checkbox style) */}
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="dest-airport" 
                      checked={destType === "airport"}
                      onCheckedChange={(checked) => {
                        setDestType(checked ? "airport" : "")
                        if (!checked) setDestinationFlightNumber("")
                      }}
                    />
                    <label
                      htmlFor="dest-airport"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plane className="h-4 w-4" />
                      {t('routes.location.airport')}
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="dest-hotel" 
                      checked={destType === "hotel"}
                      onCheckedChange={(checked) => {
                        setDestType(checked ? "hotel" : "")
                        setDestinationFlightNumber("")
                      }}
                    />
                    <label
                      htmlFor="dest-hotel"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Building2 className="h-4 w-4" />
                      {t('routes.location.hotel')}
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="dest-other" 
                      checked={destType === "other"}
                      onCheckedChange={(checked) => {
                        setDestType(checked ? "other" : "")
                        setDestinationFlightNumber("")
                      }}
                    />
                    <label
                      htmlFor="dest-other"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {t('routes.location.other')}
                    </label>
                  </div>
                </div>
                
                {/* Destination Place Input */}
                <div className="mt-3 space-y-3">
                  {/* Show airport dropdown for Bangkok when airport is selected */}
                  {destType === "airport" && selectedDestination === "bangkok" ? (
                    <Select value={destinationPlace} onValueChange={setDestinationPlace}>
                      <SelectTrigger className="w-full text-base h-10">
                        <SelectValue placeholder={t('location.airport.select')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={t('location.airport.donmueang')}>
                          <div className="flex items-center gap-2">
                            <Plane className="h-4 w-4" />
                            <span>{t('location.airport.donmueang')}</span>
                          </div>
                        </SelectItem>
                        <SelectItem value={t('location.airport.suvarnabhumi')}>
                          <div className="flex items-center gap-2">
                            <Plane className="h-4 w-4" />
                            <span>{t('location.airport.suvarnabhumi')}</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      placeholder={t('location.search.placeholder')}
                      value={destinationPlace}
                      onChange={(e) => setDestinationPlace(e.target.value)}
                      className="w-full text-base h-10"
                    />
                  )}
                </div>

                {/* Selected Route Preview */}
                {selectedOrigin && selectedDestination && (
                  <div className="mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-3 text-sm flex items-center justify-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold text-blue-900">
                      {getOriginDisplayName(selectedOrigin)} → {getDestinationDisplayName(selectedDestination)}
                    </span>
                  </div>
                )}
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
                        <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                        {selectedDate ? format(selectedDate, "dd/MM/yyyy") : <span>{t('routes.select.date')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent 
                      className="w-auto p-0" 
                      align="center" 
                      side="bottom"
                      avoidCollisions={true}
                      collisionPadding={16}
                    >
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
                      <SelectValue placeholder={t('routes.select.time')} />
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

              {/* Check Price Button */}
              <div className="mt-6 text-center">
                <Button 
                  size="lg" 
                  className="px-12 py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all"
                  onClick={() => {
                    // Show price modal with car options
                    setShowPriceModal(true)
                  }}
                  disabled={!selectedOrigin || !selectedDestination || !selectedDate || !selectedTime}
                >
                  {t('routes.check.price')}
                </Button>
              </div>
              </>
              ) : (
                <>
              {/* Daily Mode: Province Selection */}
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">เลือกจังหวัด</h3>
                  <p className="text-sm text-gray-600">บริการรถเช่าแบบรายวัน (8 ชั่วโมง)</p>
                </div>

                {/* Province Grid */}
                {provincesLoading ? (
                  <div className="text-center py-8 text-gray-500">กำลังโหลด...</div>
                ) : provinces.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>ยังไม่มีจังหวัด</p>
                    <p className="text-sm">กรุณาเพิ่มจังหวัดใน Dashboard</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {provinces.map((province) => (
                      <button
                        key={province.id}
                        onClick={() => {
                          setSelectedProvinceData(province)
                          setShowProvinceModal(true)
                        }}
                        className={cn(
                          "relative rounded-xl overflow-hidden border-2 transition-all duration-200",
                          "hover:scale-105 hover:shadow-lg border-gray-300 hover:border-blue-400"
                        )}
                      >
                        {/* Province Card - No Background Image */}
                        <div className="relative w-full h-32 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                          {/* Province Name */}
                          <span className="text-2xl font-bold text-white drop-shadow-lg">
                            {getLocalizedName(province)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              </>
              )}
            </CardContent>
          </Card>

        </div>
      </div>

      {/* Price Check Modal */}
      <Dialog open={showPriceModal} onOpenChange={setShowPriceModal}>
        <DialogContent className="max-w-2xl mx-auto max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-base sm:text-lg">
              เลือกประเภทรถ: {apiOrigins.find(o => o.value === selectedOrigin)?.name} → {apiDestinations.find(d => d.value === selectedDestination)?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Show all 4 car types with dynamic prices */}
            {selectedOrigin && selectedDestination ? (
              <>
                {/* Sedan */}
                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "sedan" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedCarType("sedan")}
                >
                  <div className="flex items-center gap-4">
                    <input 
                      type="radio" 
                      checked={selectedCarType === "sedan"}
                      onChange={() => setSelectedCarType("sedan")}
                      className="w-5 h-5"
                    />
                    <img src="/camry2.png" alt="Sedan" className="w-24 h-20 object-contain" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">SEDAN</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>👤 3 คน</span>
                        <span>🧳 2 ใบ</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-blue-600">{dynamicPrices.sedan.toLocaleString()} ฿</div>
                    </div>
                  </div>
                </div>

                {/* Innova */}
                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "innova" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedCarType("innova")}
                >
                  <div className="flex items-center gap-4">
                    <input 
                      type="radio" 
                      checked={selectedCarType === "innova"}
                      onChange={() => setSelectedCarType("innova")}
                      className="w-5 h-5"
                    />
                    <img src="/innova.png" alt="Innova" className="w-24 h-20 object-contain" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">INNOVA</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>👤 7 คน</span>
                        <span>🧳 4 ใบ</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-blue-600">{dynamicPrices.innova.toLocaleString()} ฿</div>
                    </div>
                  </div>
                </div>

                {/* Fortuner */}
                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "fortuner" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedCarType("fortuner")}
                >
                  <div className="flex items-center gap-4">
                    <input 
                      type="radio" 
                      checked={selectedCarType === "fortuner"}
                      onChange={() => setSelectedCarType("fortuner")}
                      className="w-5 h-5"
                    />
                    <img src="/fortune.png" alt="Fortuner" className="w-24 h-20 object-contain" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">FORTUNER</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>👤 7 คน</span>
                        <span>🧳 5 ใบ</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-blue-600">{dynamicPrices.fortuner.toLocaleString()} ฿</div>
                    </div>
                  </div>
                </div>

                {/* Van */}
                <div 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "van" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedCarType("van")}
                >
                  <div className="flex items-center gap-4">
                    <input 
                      type="radio" 
                      checked={selectedCarType === "van"}
                      onChange={() => setSelectedCarType("van")}
                      className="w-5 h-5"
                    />
                    <img src="/van.png" alt="Van" className="w-24 h-20 object-contain" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">VAN</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>👤 9 คน</span>
                        <span>🧳 8 ใบ</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-blue-600">{dynamicPrices.van.toLocaleString()} ฿</div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">กรุณาเลือกต้นทางและปลายทาง</div>
            )}

            {/* Customer Contact Section */}
            <div className="border-t pt-4 sm:pt-6 mt-4 sm:mt-6">
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 text-center">{t('customer.contact').toUpperCase()}</h3>
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="customer-name" className="text-xs sm:text-sm font-medium">{t('customer.firstname')}</Label>
                    <Input
                      id="customer-name"
                      placeholder={t('customer.name.placeholder')}
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer-surname" className="text-xs sm:text-sm font-medium">{t('customer.lastname')}</Label>
                    <Input
                      id="customer-surname"
                      placeholder={t('customer.surname.placeholder')}
                      value={customerInfo.surname}
                      onChange={(e) => setCustomerInfo({...customerInfo, surname: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="customer-tel" className="text-xs sm:text-sm font-medium">{t('customer.phone')}</Label>
                  <Input
                    id="customer-tel"
                    placeholder={t('customer.phone.placeholder')}
                    value={customerInfo.tel}
                    onChange={(e) => setCustomerInfo({...customerInfo, tel: e.target.value})}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="customer-email" className="text-xs sm:text-sm font-medium">{t('customer.email')}</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    placeholder={t('customer.email.placeholder')}
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <div className="pt-4 sm:pt-6">
              <Button 
                className="w-full py-2 sm:py-3 text-base sm:text-lg font-semibold"
                disabled={!selectedCarType || !customerInfo.name || !customerInfo.surname || !customerInfo.tel || !customerInfo.email}
                onClick={() => {
                  setShowPriceModal(false)
                  
                  // Get the selected car price
                  const selectedPrice = dynamicPrices[selectedCarType as keyof typeof dynamicPrices] || 0
                  
                  // Navigate to payment page with booking data
                  const paymentParams = new URLSearchParams({
                    origin: selectedOrigin,
                    destination: selectedDestination,
                    originPlace: originPlace,
                    destinationPlace: destinationPlace,
                    originFlightNumber: originFlightNumber,
                    destinationFlightNumber: destinationFlightNumber,
                    originRoomNumber: originRoomNumber,
                    date: selectedDate ? selectedDate.toLocaleDateString('th-TH') : '',
                    time: selectedTime,
                    carType: selectedCarType,
                    price: selectedPrice.toString(),
                    customerName: customerInfo.name,
                    customerSurname: customerInfo.surname,
                    customerPhone: customerInfo.tel,
                    customerEmail: customerInfo.email
                  })
                  
                  router.push(`/payment?${paymentParams.toString()}`)
                }}
              >
                {t('routes.proceed')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Province Detail Modal */}
      <Dialog open={showProvinceModal} onOpenChange={setShowProvinceModal}>
        <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-lg">
              รูปโฆษณาจังหวัด
            </DialogTitle>
          </DialogHeader>

          {selectedProvinceData && (
            <div className="space-y-4">
              {/* Province Advertisement Image */}
              <div className="relative w-full h-64 rounded-lg overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600">
                {selectedProvinceData.imageUrl ? (
                  <img 
                    src={selectedProvinceData.imageUrl} 
                    alt={selectedProvinceData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <MapPin className="h-20 w-20 text-white opacity-50" />
                  </div>
                )}
              </div>

              {/* Province Details */}
              <div className="bg-gray-100 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2">รายละเอียด สถานที่เที่ยว</h3>
                <p className="text-sm text-gray-700 whitespace-pre-line">
                  {selectedProvinceData.description}
                </p>
              </div>

              {/* Contact Button */}
              <Button 
                className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                onClick={() => {
                  setShowProvinceModal(false)
                  window.open('https://lin.ee/F4f3Xss', '_blank')
                }}
              >
                ติดต่อเรา
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
