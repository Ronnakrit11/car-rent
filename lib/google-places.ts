"use server"

import { Client } from "@googlemaps/google-maps-services-js"

const client = new Client()

export interface PlaceResult {
  place_id: string
  formatted_address: string
  name: string
}

export const searchPlaces = async (input: string): Promise<PlaceResult[]> => {
  if (!input || input.length < 2) return []

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    console.error("Google Maps API key not found")
    return []
  }

  try {
    const response = await client.placeAutocomplete({
      params: {
        input,
        key: apiKey,
        language: "th",
        components: ["country:th"], // Restrict to Thailand
      },
    })

    return (
      response.data.predictions?.map((prediction) => ({
        place_id: prediction.place_id,
        formatted_address: prediction.description,
        name: prediction.structured_formatting?.main_text || prediction.description,
      })) || []
    )
  } catch (error) {
    console.error("Error fetching place predictions:", error)
    return []
  }
}
