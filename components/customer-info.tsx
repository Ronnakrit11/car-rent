"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Phone, Mail, MessageCircle, Languages } from "lucide-react"
import { useBooking } from "@/contexts/booking-context"
import { useLanguage } from "@/contexts/language-context"
import { useState } from "react"

export function CustomerInfo() {
  const { bookingData, updateBookingData } = useBooking()
  const { t } = useLanguage()
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")

  const handleNameChange = (first: string, last: string) => {
    const fullName = `${first} ${last}`.trim()
    updateBookingData({ customerName: fullName })
  }

  const handleEmailChange = (email: string) => {
    updateBookingData({ customerEmail: email })
  }

  const handlePhoneChange = (phone: string) => {
    updateBookingData({ customerPhone: phone })
  }
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">{t('booking.step4')}</h2>
            <p className="text-muted-foreground">{t('customer.subtitle')}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                {t('customer.title')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="first-name" className="text-sm font-medium">
                    {t('customer.firstname')} *
                  </Label>
                  <Input 
                    id="first-name" 
                    placeholder={t('customer.firstname')} 
                    required 
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value)
                      handleNameChange(e.target.value, lastName)
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last-name" className="text-sm font-medium">
                    {t('customer.lastname')} *
                  </Label>
                  <Input 
                    id="last-name" 
                    placeholder={t('customer.lastname')} 
                    required 
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value)
                      handleNameChange(firstName, e.target.value)
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {t('customer.phone')} *
                  </Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="08X-XXX-XXXX" 
                    required 
                    onChange={(e) => handlePhoneChange(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="line-id" className="text-sm font-medium flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    LINE ID
                  </Label>
                  <Input id="line-id" placeholder="LINE ID (ถ้ามี)" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {t('customer.email')} *
                  </Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="example@email.com" 
                    required 
                    value={bookingData.customerEmail || ""}
                    onChange={(e) => handleEmailChange(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <Languages className="h-4 w-4" />
                    {t('customer.language')}
                  </Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder={t('customer.language.select')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="thai">ไทย</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="chinese">中文</SelectItem>
                      <SelectItem value="both">ไทย + English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  {t('customer.note')}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
