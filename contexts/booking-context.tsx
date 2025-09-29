"use client"

import React, { createContext, useContext, useState, useCallback } from 'react'

interface BookingData {
  selectedRoute: string
  selectedVehicle: string
  selectedCar: string
  selectedDate?: Date
  selectedTime?: string
  flightNo?: string
  passengers?: number
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  pickupLocation?: string
  dropoffLocation?: string
  pickupNotes?: string
  dropoffNotes?: string
  specialRequests?: string
  paymentCompleted?: boolean
  bookingId?: string
  paymentMethod?: string
  transactionId?: string
}

interface BookingContextType {
  bookingData: BookingData
  updateBookingData: (data: Partial<BookingData>) => void
}

const BookingContext = createContext<BookingContextType | undefined>(undefined)

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [bookingData, setBookingData] = useState<BookingData>({
    selectedRoute: "",
    selectedVehicle: "",
    selectedCar: "",
  })

  const updateBookingData = useCallback((data: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...data }))
  }, [])

  return (
    <BookingContext.Provider value={{ bookingData, updateBookingData }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider')
  }
  return context
}
