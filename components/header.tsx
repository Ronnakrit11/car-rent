'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Globe, Menu, Home, BookOpen, Headphones, Phone, Info, FileText } from "lucide-react"
import { useLanguage, Language } from "@/contexts/language-context"
import Image from "next/image"

export function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showBookingDialog, setShowBookingDialog] = useState(false)
  const [showContactDialog, setShowContactDialog] = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [activeNav, setActiveNav] = useState('home')

  const languageLabels = {
    th: 'ไทย',
    en: 'ENG',
    ko: '한국어',
    zh: '中文',
    hi: 'हिन्दी',
    ja: '日本語'
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
  }

  const handleViewBooking = () => {
    if (bookingId.trim()) {
      router.push(`/thank-you?bookingId=${bookingId.trim()}`)
      setShowBookingDialog(false)
      setBookingId('')
      setShowMobileMenu(false)
    }
  }

  const handleContactUs = () => {
    setActiveNav('contact')
    setShowContactDialog(true)
    setShowMobileMenu(false)
  }

  const handleGoHome = () => {
    setActiveNav('home')
    router.push('/')
    setShowMobileMenu(false)
  }

  const handleShowBookingDialog = () => {
    setActiveNav('booking')
    setShowBookingDialog(true)
  }

  const handleAboutUs = () => {
    setActiveNav('about')
    // Navigate to about page or open about dialog
    // For now, we'll just set the active state
  }

  const handleArticles = () => {
    setActiveNav('articles')
    router.push('/articles')
    setShowMobileMenu(false)
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0092fa] shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Goodtriptaxi"
                  width={320}
                  height={82}
                  className="h-32 w-auto"
                  priority
                />
              </div>
              
              {/* Desktop Navigation Menu - Large screens only */}
              <nav className="hidden lg:flex items-center space-x-6">
                <button
                  onClick={handleGoHome}
                  className={`text-base font-medium transition-colors hover:text-yellow-300 ${
                    activeNav === 'home' ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {t('nav.home')}
                </button>
                <button
                  onClick={handleShowBookingDialog}
                  className={`text-base font-medium transition-colors hover:text-yellow-300 ${
                    activeNav === 'booking' ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {t('nav.booking')}
                </button>
                <button
                  onClick={handleAboutUs}
                  className={`text-base font-medium transition-colors hover:text-yellow-300 ${
                    activeNav === 'about' ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {t('nav.about')}
                </button>
                <button
                  onClick={handleArticles}
                  className={`text-base font-medium transition-colors hover:text-yellow-300 ${
                    activeNav === 'articles' ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {t('nav.articles')}
                </button>
                <button
                  onClick={handleContactUs}
                  className={`text-base font-medium transition-colors hover:text-yellow-300 ${
                    activeNav === 'contact' ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {t('nav.contact')}
                </button>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-1 bg-white/10 hover:bg-white/20 text-white border-white/30 hover:border-white/50"
                    aria-label="Select language"
                  >
                    <Globe className="h-4 w-4" />
                    <span>{languageLabels[language]}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleLanguageChange('th')}>
                    ไทย
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('en')}>
                    ENG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('ko')}>
                    한국어
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('zh')}>
                    中文
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('hi')}>
                    हिन्दी
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLanguageChange('ja')}>
                    日本語
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Hamburger Menu - Mobile/Tablet Only (hidden on lg) */}
              <div className="lg:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-1 bg-white/10 hover:bg-white/20 text-white border-white/30 hover:border-white/50"
                      aria-label="Menu"
                    >
                      <Menu className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={handleGoHome} className="cursor-pointer">
                      <Home className="h-4 w-4 mr-2" />
                      {t('nav.home')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowBookingDialog(true)} className="cursor-pointer">
                      <BookOpen className="h-4 w-4 mr-2" />
                      {t('nav.booking')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleAboutUs} className="cursor-pointer">
                      <Info className="h-4 w-4 mr-2" />
                      {t('nav.about')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleArticles} className="cursor-pointer">
                      <FileText className="h-4 w-4 mr-2" />
                      {t('nav.articles')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleContactUs} className="cursor-pointer">
                      <Headphones className="h-4 w-4 mr-2" />
                      {t('nav.contact')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Booking ID Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center">
              {t('nav.booking.check')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bookingId" className="text-sm font-medium">
                {t('nav.booking.id.label')}
              </Label>
              <Input
                id="bookingId"
                placeholder={t('nav.booking.id.placeholder')}
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleViewBooking()
                  }
                }}
                className="text-base"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowBookingDialog(false)
                  setBookingId('')
                }}
                className="flex-1"
              >
                {t('common.cancel')}
              </Button>
              <Button
                onClick={handleViewBooking}
                disabled={!bookingId.trim()}
                className="flex-1"
                style={{ backgroundColor: '#0092fa' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0077cc'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0092fa'}
              >
                {t('nav.booking.search')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Us Dialog */}
      <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center flex items-center justify-center gap-2">
              <Headphones className="h-6 w-6" style={{ color: '#0092fa' }} />
              {t('nav.contact.title')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Contact Channels */}
            <div className="grid grid-cols-2 gap-3">
              {/* LINE */}
              <a
                href="https://lin.ee/mxZQWz4"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#06C755] hover:bg-[#05b34b] text-white transition-all hover:scale-105 shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center">
                  <img src="/linelogo.png" alt="LINE" className="w-12 h-12" />
                </div>
                <span className="text-sm font-semibold">LINE</span>
              </a>

              {/* WhatsApp */}
              <a
                href="https://wa.me/66988889999"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white transition-all hover:scale-105 shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center">
                  <svg className="w-12 h-12 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <span className="text-sm font-semibold">WhatsApp</span>
              </a>

              {/* Email */}
              <a
                href="mailto:goodtriptaxiservice@gmail.com"
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white transition-all hover:scale-105 shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center">
                  <svg className="w-12 h-12 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                </div>
                <span className="text-sm font-semibold">Gmail</span>
              </a>

              {/* Telegram */}
              <a
                href="https://t.me/goodtrip"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#0088cc] hover:bg-[#0077b5] text-white transition-all hover:scale-105 shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center">
                  <svg className="w-12 h-12 text-[#0088cc]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                </div>
                <span className="text-sm font-semibold">Telegram</span>
              </a>
            </div>

            {/* Phone Number */}
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <a
                href="tel:+66988889999"
                className="flex items-center justify-center gap-3 text-gray-800 transition-colors group"
                style={{ '--hover-color': '#0092fa' } as React.CSSProperties}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0092fa'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#374151'}
              >
                <div className="p-2 bg-white rounded-full transition-colors" style={{ '--hover-bg': '#e0f2ff' } as React.CSSProperties}>
                  <Phone className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs text-gray-500">{t('nav.contact.call')}</p>
                  <p className="text-lg font-bold tracking-wide">098-281-25379</p>
                </div>
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
