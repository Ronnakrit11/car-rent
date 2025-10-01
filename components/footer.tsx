import { Car, Phone, Mail } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export function Footer() {
  const { t } = useLanguage()
  
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Car className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold text-foreground">Goodtriptaxiservice</span>
            </div>
            <p className="text-sm text-muted-foreground text-pretty">
              {t('hero.subtitle')}
            </p>
            {/* LINE QR Code */}
            <div className="pt-2">
              <img 
                src="/lineqr.png" 
                alt="LINE QR Code" 
                className="w-32 h-32 rounded-lg shadow-md"
              />
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">{t('footer.contact')}</h3>
            <div className="space-y-3">
              {/* Phone */}
              <a 
                href="tel:0962546241"
                className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Phone className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('footer.phone')}</p>
                  <p className="font-semibold text-foreground">096-254-6241</p>
                </div>
              </a>

              {/* Email */}
              <a 
                href="mailto:goodtriptaxiservice@gmail.com"
                className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group"
              >
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                  <Mail className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('footer.email')}</p>
                  <p className="font-semibold text-foreground text-xs break-all">goodtriptaxiservice@gmail.com</p>
                </div>
              </a>

              {/* LINE */}
              <a 
                href="https://lin.ee/mxZQWz4"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group"
              >
                <div className="w-10 h-10 bg-[#06C755] rounded-full flex items-center justify-center group-hover:bg-[#05b34b] transition-colors">
                  <img 
                    src="/linelogo.png" 
                    alt="LINE" 
                    className="w-6 h-6"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('footer.line')}</p>
                  <p className="font-semibold text-foreground">@goodtriptaxi</p>
                </div>
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">© 2025 Goodtriptaxiservice. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
