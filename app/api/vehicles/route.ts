import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/vehicles
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const vehicles = await prisma.vehicle.findMany({
      where: includeInactive ? {} : { active: true },
      include: {
        cars: {
          where: { active: true },
          orderBy: { rating: "desc" },
        },
      },
      orderBy: { type: "asc" },
    });

    return NextResponse.json(vehicles);
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicles" },
      { status: 500 },
    );
  }
}

// POST /api/vehicles
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, passengers, luggage, pricePerDay, surcharge, commission } = body;

    if (!type) {
      return NextResponse.json({ error: "type is required" }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        type,
        passengers: passengers ?? 0,
        luggage: luggage ?? 0,
        pricePerDay: pricePerDay ?? 0,
        surcharge: surcharge ?? 0,
        commission: commission ?? 0,
        active: true,
      },
    });
    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    console.error("Error creating vehicle:", error);
    return NextResponse.json(
      { error: "Failed to create vehicle" },
      { status: 500 },
    );
  }
}

// PUT /api/vehicles
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, type, passengers, luggage, pricePerDay, surcharge, commission, active } = body;

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        ...(type !== undefined && { type }),
        ...(passengers !== undefined && { passengers }),
        ...(luggage !== undefined && { luggage }),
        ...(pricePerDay !== undefined && { pricePerDay }),
        ...(surcharge !== undefined && { surcharge }),
        ...(commission !== undefined && { commission }),
        ...(active !== undefined && { active }),
      },
      include: { cars: { where: { active: true } } },
    });
    return NextResponse.json(vehicle);
  } catch (error) {
    console.error("Error updating vehicle:", error);
    return NextResponse.json(
      { error: "Failed to update vehicle" },
      { status: 500 },
    );
  }
}

// DELETE /api/vehicles
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    await prisma.vehicle.update({
      where: { id },
      data: { active: false },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting vehicle:", error);
    return NextResponse.json(
      { error: "Failed to delete vehicle" },
      { status: 500 },
    );
  }
}
