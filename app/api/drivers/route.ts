import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST - Create driver application
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, phone, password, lineId, idCardImageUrl, cars } = body;

    // Validate required fields
    if (!firstName || !lastName || !phone || !password || !lineId || !idCardImageUrl || !cars || !Array.isArray(cars) || cars.length === 0) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate cars data
    for (const car of cars) {
      if (!car.carImageUrl || !car.carType || !car.carModel || !car.carYear) {
        return NextResponse.json(
          { error: 'All car fields are required' },
          { status: 400 }
        );
      }
    }

    // Check if phone number already exists
    const existingDriver = await prisma.driverApplication.findFirst({
      where: { phone }
    });

    if (existingDriver) {
      return NextResponse.json(
        { error: 'Phone number already registered' },
        { status: 400 }
      );
    }

    // Create driver application with cars
    const driverApplication = await prisma.driverApplication.create({
      data: {
        firstName,
        lastName,
        phone,
        password, // In production, hash this password
        lineId,
        idCardImageUrl,
        status: 'PENDING',
        cars: {
          create: cars.map((car: any) => ({
            carImageUrl: car.carImageUrl,
            carType: car.carType,
            carModel: car.carModel,
            carYear: car.carYear
          }))
        }
      },
      include: {
        cars: true
      }
    });

    return NextResponse.json({
      message: 'Application submitted successfully',
      application: driverApplication
    }, { status: 201 });
  } catch (error) {
    console.error('Driver registration error:', error);
    return NextResponse.json(
      { error: 'Failed to submit application' },
      { status: 500 }
    );
  }
}

// GET - Fetch all driver applications (admin only)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where = status ? { status: status as any } : {};

    const applications = await prisma.driverApplication.findMany({
      where,
      include: {
        cars: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Fetch applications error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

// PATCH - Update driver application status (admin only)
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, rejectionReason } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID and status are required' },
        { status: 400 }
      );
    }

    const updatedApplication = await prisma.driverApplication.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === 'REJECTED' ? rejectionReason : null
      },
      include: {
        cars: true
      }
    });

    return NextResponse.json(updatedApplication);
  } catch (error) {
    console.error('Update application error:', error);
    return NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
  }
}
