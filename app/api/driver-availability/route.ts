import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - ดึงสถานะความพร้อมของ driver สำหรับวันพรุ่งนี้
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const driverId = searchParams.get("driverId");
    const date = searchParams.get("date"); // YYYY-MM-DD format

    if (!driverId) {
      return NextResponse.json(
        { error: "Driver ID is required" },
        { status: 400 },
      );
    }

    // If no date specified, get tomorrow's date
    let targetDate = date;
    if (!targetDate) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const year = tomorrow.getFullYear();
      const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
      const day = String(tomorrow.getDate()).padStart(2, "0");
      targetDate = `${year}-${month}-${day}`;
    }

    // Check if driver already confirmed for this date
    const availability = await prisma.driverAvailability.findUnique({
      where: {
        driverApplicationId_date: {
          driverApplicationId: driverId,
          date: targetDate,
        },
      },
    });

    return NextResponse.json({
      date: targetDate,
      availability: availability || null,
      hasConfirmed: !!availability,
    });
  } catch (error) {
    console.error("Fetch availability error:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 },
    );
  }
}

// POST - บันทึกสถานะความพร้อมของ driver
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { driverId, isAvailable, pickupOrigin } = body;

    if (!driverId || typeof isAvailable !== "boolean") {
      return NextResponse.json(
        { error: "Driver ID and availability status are required" },
        { status: 400 },
      );
    }

    // Get tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const targetDate = `${year}-${month}-${day}`;

    // Upsert availability (create or update)
    const availability = await prisma.driverAvailability.upsert({
      where: {
        driverApplicationId_date: {
          driverApplicationId: driverId,
          date: targetDate,
        },
      },
      update: {
        isAvailable,
        confirmedAt: new Date(),
        ...(pickupOrigin !== undefined && { pickupOrigin }),
      },
      create: {
        driverApplicationId: driverId,
        date: targetDate,
        isAvailable,
        pickupOrigin: pickupOrigin ?? null,
      },
    });

    return NextResponse.json(
      {
        message: "Availability confirmed successfully",
        availability,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Confirm availability error:", error);
    return NextResponse.json(
      { error: "Failed to confirm availability" },
      { status: 500 },
    );
  }
}
