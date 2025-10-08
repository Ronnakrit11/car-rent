import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all destinations (optionally filter by origin)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const originValue = searchParams.get('originValue')

    const destinations = await prisma.destination.findMany({
      where: {
        active: true,
        ...(originValue ? { originValue } : {})
      },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(destinations)
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch destinations' },
      { status: 500 }
    )
  }
}

// POST create new destination
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, value, originValue, icon } = body

    const destination = await prisma.destination.create({
      data: {
        name,
        value,
        originValue,
        icon: icon || 'map-pin'
      }
    })

    return NextResponse.json(destination)
  } catch (error) {
    console.error('Error creating destination:', error)
    return NextResponse.json(
      { error: 'Failed to create destination' },
      { status: 500 }
    )
  }
}

// DELETE destination
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Destination ID is required' },
        { status: 400 }
      )
    }

    await prisma.destination.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting destination:', error)
    return NextResponse.json(
      { error: 'Failed to delete destination' },
      { status: 500 }
    )
  }
}
