"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { MapPin, Calendar, Clock } from "lucide-react"

export function SearchForm() {
  const [pickupDate, setPickupDate] = React.useState<Date>()
  const [returnDate, setReturnDate] = React.useState<Date>()

  return (
    <section className="py-8 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="p-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="pickup" className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Pickup location
              </Label>
              <Input id="pickup" placeholder="Enter city or airport" className="w-full" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Pickup date
              </Label>
              <DatePicker date={pickupDate} onDateChange={setPickupDate} placeholder="Select pickup date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pickup-time" className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pickup time
              </Label>
              <Input id="pickup-time" type="time" defaultValue="10:00" className="w-full" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Return date
              </Label>
              <DatePicker date={returnDate} onDateChange={setReturnDate} placeholder="Select return date" />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="different-return" className="rounded border-border" />
              <Label htmlFor="different-return" className="text-sm text-muted-foreground">
                Different return location
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="age" className="text-sm text-muted-foreground">
                Main driver's age:
              </Label>
              <select className="text-sm border border-border rounded px-2 py-1 bg-background">
                <option>30+</option>
                <option>25-29</option>
                <option>21-24</option>
                <option>18-20</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <Button size="lg" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90">
              Search
            </Button>
          </div>
        </Card>
      </div>
    </section>
  )
}
