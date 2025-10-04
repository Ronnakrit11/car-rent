'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Language, useLanguage } from '@/contexts/language-context'

const languages = [
  { code: 'th' as Language, name: 'Thai', flag: '🇹🇭', label: 'Thai' },
  { code: 'en' as Language, name: 'English', flag: '🇬🇧', label: 'ENG' },
  { code: 'zh' as Language, name: 'Chinese', flag: '🇨🇳', label: '中文' },
  { code: 'ko' as Language, name: 'Korean', flag: '🇰🇷', label: '한국어' },
  { code: 'hi' as Language, name: 'Hindi', flag: '🇮🇳', label: 'हिंदी' },
]

export default function LanguageModal() {
  const { setLanguage } = useLanguage()
  const [showModal, setShowModal] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check if user has already selected a language
    const hasSelectedLanguage = localStorage.getItem('language')
    if (!hasSelectedLanguage) {
      // Show modal after a short delay for better UX
      setTimeout(() => {
        setShowModal(true)
      }, 200)
    }
  }, [])

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang)
    setShowModal(false)
  }

  if (!mounted) return null

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogContent className="sm:max-w-md max-w-[90vw] p-0 overflow-hidden border-0">
        <div className="relative">
          {/* Header Image Section */}
          <div className="relative w-full bg-gradient-to-b from-blue-50 to-white">
            <div className="text-center pt-6 pb-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-red-600 mb-4" style={{ fontFamily: 'cursive' }}>
                Welcome to Thailand
              </h1>
              
              {/* Thailand Landmarks - Decorative */}
              <div className="flex justify-center items-center gap-2 mb-4 px-4">
                <span className="text-4xl">🏛️</span>
                <span className="text-5xl">🙏</span>
                <span className="text-4xl">🛕</span>
              </div>
              
              {/* Cars Display */}
              <div className="flex justify-center gap-2 mb-4 px-4">
                <span className="text-3xl">🚗</span>
                <span className="text-3xl">🚙</span>
                <span className="text-3xl">🚐</span>
              </div>
              
              {/* Happy with GoodTrip */}
              <div className="bg-blue-500 text-white py-3 px-6 inline-block rounded-lg mb-4">
                <p className="text-xl font-bold">
                  Happy with <span className="text-yellow-300">GoodTrip</span>
                </p>
              </div>
            </div>
          </div>

          {/* Language Selection Section */}
          <div className="p-6 bg-white">
            <h2 className="text-center text-lg font-semibold mb-6 text-gray-800">
              เลือกภาษาของคุณ
            </h2>
            
            {/* First Row: Thai and English */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {languages.slice(0, 2).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className="flex flex-col items-center p-4 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-4xl sm:text-5xl mb-2 group-hover:scale-110 transition-transform shadow-md">
                    {lang.flag}
                  </div>
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    {lang.label}
                  </span>
                </button>
              ))}
            </div>
            
            {/* Second Row: Chinese, Korean, Hindi */}
            <div className="grid grid-cols-3 gap-3">
              {languages.slice(2).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className="flex flex-col items-center p-3 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-3xl sm:text-4xl mb-2 group-hover:scale-110 transition-transform shadow-md">
                    {lang.flag}
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">
                    {lang.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
