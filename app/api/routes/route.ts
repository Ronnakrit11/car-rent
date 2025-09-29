import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/routes - Get all active routes
export async function GET() {
  try {
    const routes = await prisma.route.findMany({
      where: {
        active: true,
      },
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
