import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'

    const cars = await prisma.car.findMany({
      where: includeInactive ? {} : { active: true },
      include: { vehicle: true },
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(cars)
  } catch (error) {
    console.error('Error fetching cars:', error)
    return NextResponse.json({ error: 'Failed to fetch cars' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, year, features, image, rating, vehicleId } = body

    if (!name || !year || !vehicleId) {
      return NextResponse.json({ error: 'name, year, and vehicleId are required' }, { status: 400 })
    }

    const car = await prisma.car.create({
      data: {
        name,
        year,
        features: features ?? [],
        image: image ?? null,
        rating: rating ?? 4.5,
        vehicleId,
        active: true
      },
      include: { vehicle: true }
    })
    return NextResponse.json(car, { status: 201 })
  } catch (error) {
    console.error('Error creating car:', error)
    return NextResponse.json({ error: 'Failed to create car' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, year, features, image, rating, vehicleId, active } = body

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    const car = await prisma.car.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(year !== undefined && { year }),
        ...(features !== undefined && { features }),
        ...(image !== undefined && { image }),
        ...(rating !== undefined && { rating }),
        ...(vehicleId !== undefined && { vehicleId }),
        ...(active !== undefined && { active })
      },
      include: { vehicle: true }
    })
    return NextResponse.json(car)
  } catch (error) {
    console.error('Error updating car:', error)
    return NextResponse.json({ error: 'Failed to update car' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    await prisma.car.update({
      where: { id },
      data: { active: false }
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting car:', error)
    return NextResponse.json({ error: 'Failed to delete car' }, { status: 500 })
  }
}
