import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - ดึงรายการแบนเนอร์ทั้งหมด
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'

    const banners = await prisma.banner.findMany({
      where: includeInactive ? {} : { active: true },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(banners)
  } catch (error) {
    console.error('Error fetching banners:', error)
    return NextResponse.json(
      { error: 'Failed to fetch banners' },
      { status: 500 }
    )
  }
}

// POST - เพิ่มแบนเนอร์ใหม่
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, imageUrl, linkUrl, active, order } = body

    if (!title || !imageUrl) {
      return NextResponse.json(
        { error: 'กรุณากรอกชื่อและอัพโหลดรูปภาพ' },
        { status: 400 }
      )
    }

    const banner = await prisma.banner.create({
      data: {
        title,
        imageUrl,
        linkUrl: linkUrl || null,
        active: active ?? true,
        order: order ?? 0
      }
    })

    return NextResponse.json(banner)
  } catch (error) {
    console.error('Error creating banner:', error)
    return NextResponse.json(
      { error: 'Failed to create banner' },
      { status: 500 }
    )
  }
}

// PUT - แก้ไขแบนเนอร์
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, title, imageUrl, linkUrl, active, order } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Banner ID is required' },
        { status: 400 }
      )
    }

    const banner = await prisma.banner.update({
      where: { id },
      data: {
        title,
        imageUrl,
        linkUrl: linkUrl || null,
        active,
        order
      }
    })

    return NextResponse.json(banner)
  } catch (error) {
    console.error('Error updating banner:', error)
    return NextResponse.json(
      { error: 'Failed to update banner' },
      { status: 500 }
    )
  }
}

// DELETE - ลบแบนเนอร์
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Banner ID is required' },
        { status: 400 }
      )
    }

    await prisma.banner.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting banner:', error)
    return NextResponse.json(
      { error: 'Failed to delete banner' },
      { status: 500 }
    )
  }
}
