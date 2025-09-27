import { Card, CardContent } from "@/components/ui/card"
import { MapPin, Smartphone, Shield } from "lucide-react"

const features = [
  {
    icon: MapPin,
    title: "Travel just got easier",
    description: "Rent a car for a weekend getaway or even a month",
    image: "/scenic-road-trip-with-mountains.jpg",
  },
  {
    icon: Smartphone,
    title: "Car rental, made easy",
    description: "Compare and book a rental car in minutes",
    image: "/smartphone-app-interface-car-booking.jpg",
  },
  {
    icon: Shield,
    title: "Flexible booking & free cancellation",
    description: "Book a rental car the same day or months in advance",
    image: "/calendar-booking-interface-green-checkmark.jpg",
  },
]

export function FeaturesSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
              <div className="aspect-video overflow-hidden">
                <img
                  src={feature.image || "/placeholder.svg"}
                  alt={feature.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <feature.icon className="h-6 w-6 text-primary" />
                  <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                </div>
                <p className="text-muted-foreground text-pretty">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
