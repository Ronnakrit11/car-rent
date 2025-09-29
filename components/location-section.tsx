"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation, MessageSquare } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { useBooking } from "@/contexts/booking-context"

export function LocationSection() {
  const { t } = useLanguage()
  const { updateBookingData } = useBooking()
  const [pickupLocation, setPickupLocation] = React.useState("")
  const [dropoffLocation, setDropoffLocation] = React.useState("")
  const [pickupNotes, setPickupNotes] = React.useState("")
  const [dropoffNotes, setDropoffNotes] = React.useState("")

  const handlePickupLocationChange = (location: string) => {
    setPickupLocation(location)
    updateBookingData({ pickupLocation: location })
  }

  const handleDropoffLocationChange = (location: string) => {
    setDropoffLocation(location)
    updateBookingData({ dropoffLocation: location })
  }

  const handlePickupNotesChange = (notes: string) => {
    setPickupNotes(notes)
    updateBookingData({ pickupNotes: notes })
  }

  const handleDropoffNotesChange = (notes: string) => {
    setDropoffNotes(notes)
    updateBookingData({ dropoffNotes: notes })
  }

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">{t('booking.step3')}</h2>
            <p className="text-muted-foreground">{t('location.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pickup Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-green-600" />
                  {t('location.pickup')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup-search">{t('location.search')}</Label>
                  <div className="relative">
                    <Input
                      id="pickup-search"
                      placeholder={t('location.search.placeholder')}
                      value={pickupLocation}
                      onChange={(e) => handlePickupLocationChange(e.target.value)}
                    />
                    <Button size="sm" variant="outline" className="absolute right-1 top-1 h-8 bg-transparent">
                      <Navigation className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('location.maps.support')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickup-notes">{t('location.pickup.notes')}</Label>
                  <Textarea 
                    id="pickup-notes" 
                    placeholder={t('location.pickup.notes.placeholder')} 
                    rows={3} 
                    value={pickupNotes}
                    onChange={(e) => handlePickupNotesChange(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Drop-off Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-red-600" />
                  {t('location.dropoff')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="dropoff-search">{t('location.search')}</Label>
                  <div className="relative">
                    <Input
                      id="dropoff-search"
                      placeholder={t('location.search.placeholder')}
                      value={dropoffLocation}
                      onChange={(e) => handleDropoffLocationChange(e.target.value)}
                    />
                    <Button size="sm" variant="outline" className="absolute right-1 top-1 h-8 bg-transparent">
                      <Navigation className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dropoff-notes">{t('location.dropoff.notes')}</Label>
                  <Textarea 
                    id="dropoff-notes" 
                    placeholder={t('location.dropoff.notes.placeholder')} 
                    rows={3} 
                    value={dropoffNotes}
                    onChange={(e) => handleDropoffNotesChange(e.target.value)}
                  />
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
