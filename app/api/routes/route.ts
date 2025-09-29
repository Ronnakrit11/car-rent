import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/routes - Get all routes (including inactive for admin)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'
    
    const routes = await prisma.route.findMany({
      where: includeInactive ? {} : { active: true },
      orderBy: [
        { popular: 'desc' },
        { name: 'asc' },
      ],
    })

    return NextResponse.json(routes)
  } catch (error) {
    console.error('Error fetching routes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch routes' },
      { status: 500 }
    )
  }
}

// POST /api/routes - Create a new route
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, price, duration, popular = false } = body

    // Validate required fields
    if (!name || !price || !duration) {
      return NextResponse.json(
        { error: 'Name, price, and duration are required' },
        { status: 400 }
      )
    }

    const route = await prisma.route.create({
      data: {
        name,
        price: parseInt(price),
        duration,
        popular: Boolean(popular),
        active: true,
      },
    })

    return NextResponse.json(route, { status: 201 })
  } catch (error) {
    console.error('Error creating route:', error)
    return NextResponse.json(
      { error: 'Failed to create route' },
      { status: 500 }
    )
  }
}

// PUT /api/routes - Update a route
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, price, duration, popular, active } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Route ID is required' },
        { status: 400 }
      )
    }

    const route = await prisma.route.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(price && { price: parseInt(price) }),
        ...(duration && { duration }),
        ...(popular !== undefined && { popular: Boolean(popular) }),
        ...(active !== undefined && { active: Boolean(active) }),
      },
    })

    return NextResponse.json(route)
  } catch (error) {
    console.error('Error updating route:', error)
    return NextResponse.json(
      { error: 'Failed to update route' },
      { status: 500 }
    )
  }
}

// DELETE /api/routes - Delete a route
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Route ID is required' },
        { status: 400 }
      )
    }

    // Check if route is being used in any bookings
    const bookingCount = await prisma.booking.count({
      where: { routeId: id }
    })

    if (bookingCount > 0) {
      // Don't delete, just deactivate
      const route = await prisma.route.update({
        where: { id },
        data: { active: false },
      })
      return NextResponse.json({ 
        message: 'Route deactivated (has existing bookings)',
        route 
      })
    } else {
      // Safe to delete
      await prisma.route.delete({
        where: { id },
      })
      return NextResponse.json({ message: 'Route deleted successfully' })
    }
  } catch (error) {
    console.error('Error deleting route:', error)
    return NextResponse.json(
      { error: 'Failed to delete route' },
      { status: 500 }
    )
  }
}
