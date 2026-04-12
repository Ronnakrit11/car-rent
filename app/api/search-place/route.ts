import { NextRequest, NextResponse } from 'next/server'
import { searchPlaces } from '@/lib/google-places'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query) {
      return NextResponse.json({ error: 'q parameter is required' }, { status: 400 })
    }

    const results = await searchPlaces(query)

    if (!results || results.length === 0) {
      return NextResponse.json({ placeId: null, results: [] })
    }

    return NextResponse.json({
      placeId: results[0].place_id,
      name: results[0].name,
      address: results[0].formatted_address,
      results
    })
  } catch (error) {
    console.error('Error searching place:', error)
    return NextResponse.json({ error: 'Failed to search place' }, { status: 500 })
  }
}
