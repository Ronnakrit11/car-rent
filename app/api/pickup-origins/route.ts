import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const origins = await prisma.pickupOrigin.findMany({
      where: { active: true },
      orderBy: { order: 'asc' }
    })
    return NextResponse.json(origins)
  } catch (error) {
    console.error('Error fetching pickup origins:', error)
    return NextResponse.json({ error: 'Failed to fetch pickup origins' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, value, order } = body

    if (!name || !value) {
      return NextResponse.json({ error: 'name and value are required' }, { status: 400 })
    }

    const origin = await prisma.pickupOrigin.create({
      data: { name, value, order: order ?? 0, active: true }
    })
    return NextResponse.json(origin, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Name or value already exists' }, { status: 400 })
    }
    console.error('Error creating pickup origin:', error)
    return NextResponse.json({ error: 'Failed to create pickup origin' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, value, order, active } = body

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    const origin = await prisma.pickupOrigin.update({
      where: { id },
      data: { name, value, order, active }
    })
    return NextResponse.json(origin)
  } catch (error) {
    console.error('Error updating pickup origin:', error)
    return NextResponse.json({ error: 'Failed to update pickup origin' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    await prisma.pickupOrigin.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting pickup origin:', error)
    return NextResponse.json({ error: 'Failed to delete pickup origin' }, { status: 500 })
  }
}
