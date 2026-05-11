import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get active pricing config (latest one)
    let config = await prisma.pricingConfig.findFirst({
      where: { active: true },
      orderBy: { updatedAt: 'desc' }
    })

    // Create default config if none exists
    if (!config) {
      config = await prisma.pricingConfig.create({
        data: {
          ratePerKm: 15,
          active: true
        }
      })
    }

    return NextResponse.json(config)
  } catch (error) {
    console.error('Error fetching pricing config:', error)
    return NextResponse.json({ error: 'Failed to fetch pricing config' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ratePerKm, commission } = body

    if (ratePerKm === undefined || ratePerKm === null || ratePerKm < 0) {
      return NextResponse.json({ error: 'Valid ratePerKm is required' }, { status: 400 })
    }

    // Deactivate all existing configs
    await prisma.pricingConfig.updateMany({
      where: { active: true },
      data: { active: false }
    })

    // Create new active config
    const config = await prisma.pricingConfig.create({
      data: {
        ratePerKm: parseFloat(ratePerKm),
        commission: parseInt(commission) || 0,
        active: true
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Pricing config updated successfully',
      config
    })
  } catch (error) {
    console.error('Error updating pricing config:', error)
    return NextResponse.json({ error: 'Failed to update pricing config' }, { status: 500 })
  }
}
