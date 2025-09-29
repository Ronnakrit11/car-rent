import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/vehicles - Get all active vehicles with their cars
export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: {
        active: true,
      },
      include: {
        cars: {
          where: {
            active: true,
          },
          orderBy: {
            rating: 'desc',
          },
        },
      },
      orderBy: {
        type: 'asc',
      },
    })

    return NextResponse.json(vehicles)
  } catch (error) {
    console.error('Error fetching vehicles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch vehicles' },
      { status: 500 }
    )
  }
}
