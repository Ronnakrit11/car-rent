import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, password } = body;

    // Validate input
    if (!phone || !password) {
      return NextResponse.json(
        { error: 'กรุณากรอกเบอร์โทรและรหัสผ่าน' },
        { status: 400 }
      );
    }

    // Find driver by phone
    const driver = await prisma.driverApplication.findFirst({
      where: { phone }
    });

    if (!driver) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลคนขับ' },
        { status: 404 }
      );
    }

    // Check if driver is approved
    if (driver.status !== 'APPROVED') {
      if (driver.status === 'PENDING') {
        return NextResponse.json(
          { error: 'คำขอสมัครของคุณยังอยู่ระหว่างการพิจารณา' },
          { status: 403 }
        );
      }
      if (driver.status === 'REJECTED') {
        return NextResponse.json(
          { error: 'คำขอสมัครของคุณถูกปฏิเสธ กรุณาติดต่อเจ้าหน้าที่' },
          { status: 403 }
        );
      }
    }

    // Verify password (in production, use bcrypt)
    if (driver.password !== password) {
      return NextResponse.json(
        { error: 'รหัสผ่านไม่ถูกต้อง' },
        { status: 401 }
      );
    }

    // Create session data (excluding sensitive info)
    const sessionData = {
      id: driver.id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      phone: driver.phone,
      status: driver.status,
      loginTime: Date.now()
    };

    return NextResponse.json({
      message: 'เข้าสู่ระบบสำเร็จ',
      driver: sessionData
    });
  } catch (error) {
    console.error('Driver signin error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' },
      { status: 500 }
    );
  }
}
