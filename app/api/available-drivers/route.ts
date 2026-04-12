import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - ดึงรายชื่อคนขับที่ว่างสำหรับวันที่กำหนด
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date"); // YYYY-MM-DD format

    if (!date) {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    // ดึงคนขับที่:
    // 1. Status = APPROVED
    // 2. ยืนยันว่างสำหรับวันนั้น (isAvailable = true)
    const availableDrivers = await prisma.driverApplication.findMany({
      where: {
        status: "APPROVED",
        availability: {
          some: {
            date: date,
            isAvailable: true,
          },
        },
      } as any,
      include: {
        cars: true,
        availability: {
          where: {
            date: date,
          },
        },
      } as any,
      orderBy: {
        firstName: "asc",
      },
    });

    // Map pickupOrigin from availability record into each driver
    const driversWithPickupOrigin = availableDrivers.map((driver: any) => ({
      ...driver,
      pickupOrigin: driver.availability?.[0]?.pickupOrigin ?? null,
    }));

    return NextResponse.json({
      date,
      availableDrivers: driversWithPickupOrigin,
      count: driversWithPickupOrigin.length,
    });
  } catch (error) {
    console.error("Fetch available drivers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch available drivers" },
      { status: 500 },
    );
  }
}
