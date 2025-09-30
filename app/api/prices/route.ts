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
    
    // Convert to expected format with default prices based on route
    let prices = {
      sedan: 1000,
      innova: 1200,
      fortuner: 1400,
      van: 1900
    }

    // Set specific default prices for suvarnabhumi-banphe-huahin route
    if (origin === 'suvarnabhumi' && destination === 'banphe-huahin') {
      prices = {
        sedan: 1800,
        innova: 2000,
        fortuner: 2200,
        van: 2700
      }
    }

    // Set specific default prices for donmueang-pattaya-jaengwattana-bangkhen-charoennakorn route
    if (origin === 'donmueang' && destination === 'pattaya-jaengwattana-bangkhen-charoennakorn') {
      prices = {
        sedan: 1400,
        innova: 1600,
        fortuner: 1600, // Default for fortuner (not specified but needed for consistency)
        van: 1600 // Default for van (not specified but needed for consistency)
      }
    }

    // Set specific default prices for donmueang-pattaya route
    if (origin === 'donmueang' && destination === 'pattaya') {
      prices = {
        sedan: 2200, // Default for sedan (not specified but needed for consistency)
        innova: 2200, // Default for innova (not specified but needed for consistency)
        fortuner: 2200, // Default for fortuner (not specified but needed for consistency)
        van: 2200
      }
    }

    // Set specific default prices for samutprakarn-thonglor-sukhumvit-pattaya route
    if (origin === 'samutprakarn-thonglor-sukhumvit' && destination === 'pattaya') {
      prices = {
        sedan: 1200,
        innova: 1400,
        fortuner: 1500,
        van: 2000
      }
    }

    // Set specific default prices for samutprakarn-thonglor-sukhumvit-banphe-huahin route
    if (origin === 'samutprakarn-thonglor-sukhumvit' && destination === 'banphe-huahin') {
      prices = {
        sedan: 2000,
        innova: 2200,
        fortuner: 2400,
        van: 2700
      }
    }

    // Set specific default prices for donmueang-jaengwattana-bangkhen-charoennakorn-pattaya route
    if (origin === 'donmueang-jaengwattana-bangkhen-charoennakorn' && destination === 'pattaya') {
      prices = {
        sedan: 1600, // Default for sedan (not specified but needed for consistency)
        innova: 1600, // Default for innova (not specified but needed for consistency)
        fortuner: 1600,
        van: 1600 // Default for van (not specified but needed for consistency)
      }
    }

    // Set specific default prices for donmueang-jaengwattana-bangkhen-charoennakorn-banphe-port route
    if (origin === 'donmueang-jaengwattana-bangkhen-charoennakorn' && destination === 'banphe-port') {
      prices = {
        sedan: 2000,
        innova: 2200, // Default for innova (not specified but needed for consistency)
        fortuner: 2200,
        van: 2700
      }
    }

    // Set specific default prices for suvarnabhumi-donmueang-in-city route
    if (origin === 'suvarnabhumi-donmueang' && destination === 'in-city') {
      prices = {
        sedan: 800,
        innova: 900,
        fortuner: 1000,
        van: 1200
      }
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
