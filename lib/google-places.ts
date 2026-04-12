"use server";

import { Client } from "@googlemaps/google-maps-services-js";

const client = new Client();

export interface PlaceResult {
  place_id: string;
  formatted_address: string;
  name: string;
}


export interface DistanceResult {
  distanceKm: number;
  distanceText: string;
  durationText: string;
}




export const calculateDistance = async (
  originPlaceId: string,
  destinationPlaceId: string,
): Promise<DistanceResult | null> => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    console.error("Google Maps API key not found");
    return null;
  }

  try {
    const response = await client.distancematrix({
      params: {
        origins: [`place_id:${originPlaceId}`],
        destinations: [`place_id:${destinationPlaceId}`],
        key: apiKey,
        language: "th",
      },
    });

    // Check for API-level errors (billing, permissions, etc.)
    if (response.data.status && response.data.status !== "OK") {
      console.error(
        "Distance Matrix API error:",
        response.data.status,
        response.data.error_message,
      );
      return null;
    }

    const element = response.data.rows?.[0]?.elements?.[0];
    if (!element || element.status !== "OK") {
      console.error(
        "Distance matrix returned no valid result:",
        element?.status,
      );
      return null;
    }

    return {
      distanceKm: Math.round((element.distance.value / 1000) * 10) / 10, // Round to 1 decimal
      distanceText: element.distance.text,
      durationText: element.duration.text,
    };
  } catch (error) {
    console.error("Error calculating distance:", error);
    return null;
  }
};

export const searchPlaces = async (input: string): Promise<PlaceResult[]> => {
  if (!input || input.length < 2) return [];

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    console.error("Google Maps API key not found");
    return [];
  }

  // console.log(apiKey);

  try {
    const response = await client.placeAutocomplete({
      params: {
        input,
        key: apiKey,
        language: "th",
        components: ["country:th"], // Restrict to Thailand
      },
    });
    // console.log("passed");

    return (
      response.data.predictions?.map((prediction) => ({
        place_id: prediction.place_id,
        formatted_address: prediction.description,
        name:
          prediction.structured_formatting?.main_text || prediction.description,
      })) || []
    );
  } catch (error) {
    console.error("Error fetching place predictions:", error);
    console.log("result: []");
    return [];
  }
};
