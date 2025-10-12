'use client'

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Globe } from "lucide-react"
import { useLanguage, Language } from "@/contexts/language-context"
import Image from "next/image"

export function Header() {
  const { language, setLanguage, t } = useLanguage()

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

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#2B8FE5] shadow-md">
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
          </div>
          <div className="flex items-center space-x-4">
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
          </div>
        </div>
      </div>
    </header>
  )
}
