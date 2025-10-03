'use client'

import { Header } from "@/components/header"
import { RouteSelection } from "@/components/route-selection"
import { BottomNavbar } from "@/components/bottom-navbar"
import { Footer } from "@/components/footer"
import { BookingProvider } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <BookingProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16 pb-16">
          {/* Hero Section with Route Selection */}
          <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 pt-20 pb-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto text-center mb-8">
                <h1 className="text-4xl md:text-6xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-3">
                  {t('hero.title')}
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                  {t('hero.subtitle')}
                </p>
              </div>
            </div>
          </section>

          {/* Step 1: Route/Package Selection */}
          <RouteSelection />

        
        

      

        </main>
        <Footer />
        <BottomNavbar />
      </div>
    </BookingProvider>
  )
}
