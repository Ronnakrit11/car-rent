'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Language, useLanguage } from '@/contexts/language-context'
import Image from 'next/image'

const languages = [
  { code: 'th' as Language, name: 'Thai', flagImage: '/3.png', label: 'Thai' },
  { code: 'en' as Language, name: 'English', flagImage: '/4.png', label: 'ENG' },
  { code: 'zh' as Language, name: 'Chinese', flagImage: '/5.png', label: '中文' },
  { code: 'ko' as Language, name: 'Korean', flagImage: '/6.png', label: '한국어' },
  { code: 'hi' as Language, name: 'Hindi', flagImage: '/7.png', label: 'हिंदी' },
  { code: 'ja' as Language, name: 'Japanese', flagImage: '/japan.png', label: '日本語' },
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
      <DialogContent className="sm:max-w-md max-w-[90vw] p-0 overflow-hidden border-0 gap-0">
        <div className="relative pt-6">
          {/* Header Banner Image */}
          <div className="relative w-full px-4">
            <Image
              src="/2.jpg"
              alt="Welcome to Thailand"
              width={600}
              height={350}
              className="w-full h-auto object-cover rounded-t-lg"
              priority
            />
          </div>
          
          {/* Happy with GoodTrip Button - Below Banner */}
          <div className="flex justify-center mt-4 mb-2 px-6">
            <div className="bg-blue-500 text-white py-3 px-8 rounded-lg shadow-xl">
              <p className="text-xl font-bold">
                Happy with <span className="text-yellow-300">GoodTrip</span>
              </p>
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
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-md">
                    <Image
                      src={lang.flagImage}
                      alt={lang.name}
                      width={96}
                      height={96}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    {lang.label}
                  </span>
                </button>
              ))}
            </div>
            
            {/* Second Row: Chinese, Korean, Hindi, Japanese */}
            <div className="grid grid-cols-4 gap-3">
              {languages.slice(2).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className="flex flex-col items-center p-3 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-md">
                    <Image
                      src={lang.flagImage}
                      alt={lang.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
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
