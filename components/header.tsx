'use client'

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Car, Globe, Calendar } from "lucide-react"
import { useLanguage, Language } from "@/contexts/language-context"

export function Header() {
  const { language, setLanguage, t } = useLanguage()

  const languageLabels = {
    th: 'ไทย',
    en: 'ENG',
    ko: '한국어',
    zh: '中文',
    hi: 'हिन्दी'
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
  }

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <Car className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-foreground">Goodtriptaxi</span>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a
                href="#"
                className="flex items-center space-x-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <Car className="h-4 w-4" />
                <span>{t('nav.rent')}</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                <Calendar className="h-4 w-4" />
                <span>{t('nav.manage')}</span>
              </a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <a 
              href="/login" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Admin
            </a>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-1 bg-transparent"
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
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
