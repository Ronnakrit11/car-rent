import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Fetch about page content
export async function GET() {
  try {
    // Get the first (and only) about page record
    let aboutPage = await prisma.aboutPage.findFirst()
    
    // If no record exists, create a default one
    if (!aboutPage) {
      aboutPage = await prisma.aboutPage.create({
        data: {
          title: 'เกี่ยวกับเรา',
          subtitle: 'GoodTrip Taxi Service',
          content: '<p>บริการรถรับ-ส่งสนามบิน และบริการรถเช่าพร้อมคนขับ ให้บริการด้วยความปลอดภัย สะดวกสบาย ตรงเวลา</p>',
          mission: 'มุ่งมั่นให้บริการรถรับ-ส่งที่ดีที่สุด ด้วยความปลอดภัย สะดวกสบาย และราคาที่เป็นธรรม',
          vision: 'เป็นผู้นำด้านบริการรถรับ-ส่งสนามบินและบริการรถเช่าพร้อมคนขับในประเทศไทย',
          phone: '098-281-2537',
          email: 'goodtriptaxiservice@gmail.com',
          lineId: '@goodtrip',
          address: '',
        }
      })
    }
    
    return NextResponse.json(aboutPage)
  } catch (error) {
    console.error('Error fetching about page:', error)
    return NextResponse.json(
      { error: 'Failed to fetch about page' },
      { status: 500 }
    )
  }
}

// PUT - Update about page content
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, title, subtitle, content, heroImage, mission, vision, phone, email, lineId, address } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      )
    }

    const aboutPage = await prisma.aboutPage.update({
      where: { id },
      data: {
        title: title || 'เกี่ยวกับเรา',
        subtitle,
        content,
        heroImage,
        mission,
        vision,
        phone,
        email,
        lineId,
        address,
      }
    })

    return NextResponse.json(aboutPage)
  } catch (error) {
    console.error('Error updating about page:', error)
    return NextResponse.json(
      { error: 'Failed to update about page' },
      { status: 500 }
    )
  }
}
