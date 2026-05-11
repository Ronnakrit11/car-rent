import { NextRequest, NextResponse } from 'next/server'
import { calculateDistance } from '@/lib/google-places'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const originPlaceId = searchParams.get('originPlaceId')
    const destinationPlaceId = searchParams.get('destinationPlaceId')

    if (!originPlaceId || !destinationPlaceId) {
      return NextResponse.json(
        { error: 'originPlaceId and destinationPlaceId are required' },
        { status: 400 }
      )
    }

    // Calculate distance using Google Distance Matrix
    const distanceResult = await calculateDistance(originPlaceId, destinationPlaceId)

    if (!distanceResult) {
      return NextResponse.json(
        { error: 'Failed to calculate distance' },
        { status: 500 }
      )
    }

    // Get active pricing config
    let config = await prisma.pricingConfig.findFirst({
      where: { active: true },
      orderBy: { updatedAt: 'desc' }
    })

    if (!config) {
      config = await prisma.pricingConfig.create({
        data: { ratePerKm: 15, active: true }
      })
    }

    // Calculate base distance price
    const baseDistancePrice = Math.round(distanceResult.distanceKm * config.ratePerKm)

    // Get all active vehicles with their surcharges and commissions
    const vehicles = await prisma.vehicle.findMany({
      where: { active: true },
      select: { id: true, type: true, surcharge: true, commission: true },
      orderBy: { type: 'asc' }
    })

    // Build per-vehicle prices: base + surcharge + vehicle commission
    const vehiclePrices: Record<string, number> = {}
    for (const v of vehicles) {
      vehiclePrices[v.type.toLowerCase()] = baseDistancePrice + (v.surcharge ?? 0) + (v.commission ?? 0)
    }

    return NextResponse.json({
      distance: distanceResult,
      ratePerKm: config.ratePerKm,
      commission: config.commission ?? 0,
      baseDistancePrice,
      calculatedPrice: baseDistancePrice,
      vehiclePrices,
    })
  } catch (error) {
    console.error('Error calculating distance:', error)
    return NextResponse.json(
      { error: 'Failed to calculate distance' },
      { status: 500 }
    )
  }
}
