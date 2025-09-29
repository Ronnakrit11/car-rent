import { NextRequest, NextResponse } from 'next/server'

// In-memory storage for demo (in production, use database)
let routePrices: Record<string, { sedan: number; innova: number; fortuner: number; van: number }> = {
  'suvarnabhumi-pattaya': {
    sedan: 1000,
    innova: 1200,
    fortuner: 1400,
    van: 1900
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const origin = searchParams.get('origin')
    const destination = searchParams.get('destination')
    
    if (!origin || !destination) {
      return NextResponse.json({ error: 'Origin and destination required' }, { status: 400 })
    }
    
    const routeKey = `${origin}-${destination}`
    const prices = routePrices[routeKey] || {
      sedan: 1000,
      innova: 1200,
      fortuner: 1400,
      van: 1900
    }
    
    return NextResponse.json({ prices })
  } catch (error) {
    console.error('Error fetching prices:', error)
    return NextResponse.json({ error: 'Failed to fetch prices' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { origin, destination, prices } = body
    
    if (!origin || !destination || !prices) {
      return NextResponse.json({ error: 'Origin, destination, and prices required' }, { status: 400 })
    }
    
    const routeKey = `${origin}-${destination}`
    routePrices[routeKey] = prices
    
    console.log('Updated prices for', routeKey, ':', prices)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Prices updated successfully',
      prices: routePrices[routeKey]
    })
  } catch (error) {
    console.error('Error updating prices:', error)
    return NextResponse.json({ error: 'Failed to update prices' }, { status: 500 })
  }
}
