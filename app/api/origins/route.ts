import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all origins
export async function GET() {
  try {
    const origins = await prisma.origin.findMany({
      where: { active: true },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(origins)
  } catch (error) {
    console.error('Error fetching origins:', error)
    return NextResponse.json(
      { error: 'Failed to fetch origins' },
      { status: 500 }
    )
  }
}

// POST create new origin
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, value, icon } = body

    const origin = await prisma.origin.create({
      data: {
        name,
        value,
        icon: icon || 'plane'
      }
    })

    return NextResponse.json(origin)
  } catch (error) {
    console.error('Error creating origin:', error)
    return NextResponse.json(
      { error: 'Failed to create origin' },
      { status: 500 }
    )
  }
}

// DELETE origin
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Origin ID is required' },
        { status: 400 }
      )
    }

    await prisma.origin.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting origin:', error)
    return NextResponse.json(
      { error: 'Failed to delete origin' },
      { status: 500 }
    )
  }
}
