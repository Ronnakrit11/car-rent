'use client'

import { Header } from "@/components/header"
import { RouteSelection } from "@/components/route-selection"


import { CustomerInfo } from "@/components/customer-info"
import { BookingSummary } from "@/components/booking-summary"
import { PaymentSection } from "@/components/payment-section"
import { Footer } from "@/components/footer"
import { BookingProvider } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <BookingProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pb-16">
          {/* Hero Section with Route Selection */}
          <section className="bg-gradient-to-b from-primary/5 to-background py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t('hero.title')}</h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                {t('hero.subtitle')}
              </p>
            </div>
          </section>

          {/* Step 1: Route/Package Selection */}
          <RouteSelection />

          {/* Step 2: Pickup & Drop-off Locations */}
        

          {/* Step 3: Customer Information */}
          <CustomerInfo />

          {/* Step 4: Booking Summary */}
          <BookingSummary />

          {/* Step 5: Payment */}
          <PaymentSection />
        </main>
        <Footer />
      </div>
    </BookingProvider>
  )
}
