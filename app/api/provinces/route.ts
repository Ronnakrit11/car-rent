import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all provinces
export async function GET() {
  try {
    const provinces = await prisma.province.findMany({
      where: { active: true },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(provinces)
  } catch (error) {
    console.error('Error fetching provinces:', error)
    return NextResponse.json(
      { error: 'Failed to fetch provinces' },
      { status: 500 }
    )
  }
}

// POST create new province
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, imageUrl, description } = body

    if (!name || !imageUrl || !description) {
      return NextResponse.json(
        { error: 'Name, imageUrl, and description are required' },
        { status: 400 }
      )
    }

    const province = await prisma.province.create({
      data: {
        name,
        imageUrl,
        description
      }
    })

    return NextResponse.json(province)
  } catch (error) {
    console.error('Error creating province:', error)
    return NextResponse.json(
      { error: 'Failed to create province' },
      { status: 500 }
    )
  }
}

// PUT update province
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, imageUrl, description } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Province ID is required' },
        { status: 400 }
      )
    }

    const province = await prisma.province.update({
      where: { id },
      data: {
        name,
        imageUrl,
        description
      }
    })

    return NextResponse.json(province)
  } catch (error) {
    console.error('Error updating province:', error)
    return NextResponse.json(
      { error: 'Failed to update province' },
      { status: 500 }
    )
  }
}

// DELETE province
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Province ID is required' },
        { status: 400 }
      )
    }

    await prisma.province.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting province:', error)
    return NextResponse.json(
      { error: 'Failed to delete province' },
      { status: 500 }
    )
  }
}
