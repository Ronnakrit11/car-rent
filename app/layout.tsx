import type { Metadata } from 'next'
import Script from 'next/script'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Noto_Sans_Thai } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import { LanguageProvider } from '@/contexts/language-context'
import './globals.css'

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-noto-thai',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'GoodTriptaxiService',
  description: 'GoodTriptaxiService',
  generator: 'GoodTriptaxiService',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} ${notoSansThai.variable}`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Global callback function
              window.initGoogleMaps = function() {
                console.log('✅ Google Maps API โหลดสำเร็จ');
                window.googleMapsReady = true;
                window.dispatchEvent(new Event('googleMapsReady'));
              };
            `
          }}
        />
        <script
          src="https://maps.googleapis.com/maps/api/js?key=AIzaSyAIAFoyLEAY8C5YWz2q00GuiN1JAi-CXt8&libraries=places&language=th&callback=initGoogleMaps"
          async
          defer
        />
        <LanguageProvider>
          {children}
          <Toaster />
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  )
}
