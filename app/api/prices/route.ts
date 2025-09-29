import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const origin = searchParams.get('origin')
    const destination = searchParams.get('destination')
    
    if (!origin || !destination) {
      return NextResponse.json({ error: 'Origin and destination required' }, { status: 400 })
    }
    
    // Fetch prices from database
    const routePrices = await prisma.routePrice.findMany({
      where: {
        origin,
        destination,
        active: true
      }
    })
    
    // Convert to expected format
    const prices = {
      sedan: 1000,
      innova: 1200,
      fortuner: 1400,
      van: 1900
    }
    
    // Update with database values if they exist
    routePrices.forEach(price => {
      if (price.carType === 'sedan') prices.sedan = price.price
      if (price.carType === 'innova') prices.innova = price.price
      if (price.carType === 'fortuner') prices.fortuner = price.price
      if (price.carType === 'van') prices.van = price.price
    })
    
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
    
    // Update prices in database using upsert
    const carTypes = ['sedan', 'innova', 'fortuner', 'van']
    const updatePromises = carTypes.map(carType => 
      prisma.routePrice.upsert({
        where: {
          origin_destination_carType: {
            origin,
            destination,
            carType
          }
        },
        update: {
          price: prices[carType],
          updatedAt: new Date()
        },
        create: {
          origin,
          destination,
          carType,
          price: prices[carType]
        }
      })
    )
    
    await Promise.all(updatePromises)
    
    console.log('Updated prices for', `${origin}-${destination}`, ':', prices)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Prices updated successfully',
      prices
    })
  } catch (error) {
    console.error('Error updating prices:', error)
    return NextResponse.json({ error: 'Failed to update prices' }, { status: 500 })
  }
}
