"use client"

import React, { useEffect } from 'react'
import Script from 'next/script'

interface GoogleMapsProviderProps {
  children: React.ReactNode
}

export function GoogleMapsProvider({ children }: GoogleMapsProviderProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  if (!apiKey) {
    console.error('Google Maps API key not found')
  }

  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=th`}
        strategy="beforeInteractive"
      />
      {children}
    </>
  )
}
