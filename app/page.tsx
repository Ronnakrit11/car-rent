'use client'

import { Header } from "@/components/header"
import { RouteSelection } from "@/components/route-selection"
import { BottomNavbar } from "@/components/bottom-navbar"
import { Footer } from "@/components/footer"
import { BookingProvider } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"
import { BannerCarousel } from "@/components/banner-carousel"
import { HomeArticles } from "@/components/home-articles"

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <BookingProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16 pb-16">
          {/* Hero Banner Section */}
          <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 pt-6 pb-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto mb-8">
                <BannerCarousel />
              </div>
            </div>
          </section>

          {/* Step 1: Route/Package Selection */}
          <RouteSelection />

          {/* Articles Section */}
          <HomeArticles />

        </main>
        <Footer />
        <BottomNavbar />
      </div>
    </BookingProvider>
  )
}
