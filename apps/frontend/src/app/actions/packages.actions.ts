"use server";

import { revalidatePath } from "next/cache";
import { mockPackages } from "@/lib/mock-data";
import {
  TourPackageSchema,
  CreateTourPackageSchema,
  UpdateTourPackageSchema,
  type TourPackage,
  type CreateTourPackage,
  type UpdateTourPackage,
  type PackagePricing,
  type PackageFlightBooking,
} from "@/lib/schemas/package.schema";
import { bookFlightSeats } from "./flights.actions";

const packages: TourPackage[] = [...mockPackages];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getPackages() {
  await delay(300);
  return { success: true, data: packages };
}

export async function getPackageById(id: string) {
  await delay(200);
  const pkg = packages.find((p) => p.id === id);

  if (!pkg) {
    return { success: false, error: "Package not found" };
  }

  return { success: true, data: pkg };
}

export async function createPackage(data: CreateTourPackage) {
  await delay(500);

  try {
    const validated = CreateTourPackageSchema.parse(data);

    for (const flightBooking of validated.charterFlights) {
      const result = await bookFlightSeats(flightBooking.flightId, flightBooking.seatsBooked);
      if (!result.success) {
        return { success: false, error: `Failed to book seats on flight: ${result.error}` };
      }
    }

    const newPackage = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as TourPackage;

    packages.push(newPackage);
    revalidatePath("/dashboard/packages");

    return { success: true, data: newPackage };
  } catch (error) {
    return { success: false, error: "Invalid package data" };
  }
}

export async function updatePackage(data: UpdateTourPackage) {
  await delay(400);

  try {
    const validated = UpdateTourPackageSchema.parse(data);
    const index = packages.findIndex((p) => p.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Package not found" };
    }

    packages[index] = {
      ...packages[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/dashboard/packages");
    revalidatePath(`/dashboard/packages/${validated.id}`);

    return { success: true, data: packages[index] };
  } catch (error) {
    return { success: false, error: "Invalid package data" };
  }
}

export async function deletePackage(id: string) {
  await delay(300);

  const index = packages.findIndex((p) => p.id === id);

  if (index === -1) {
    return { success: false, error: "Package not found" };
  }

  packages.splice(index, 1);
  revalidatePath("/dashboard/packages");

  return { success: true };
}

export async function calculatePackagePricing(
  flightCost: number,
  hotelCost: number,
  transferCost: number,
  visaCost: number,
  mealsCost: number,
  extrasCost: number,
  marginPercent: number,
  discount: number,
  discountType: "percent" | "fixed"
): Promise<PackagePricing> {
  await delay(100);

  const totalCost = flightCost + hotelCost + transferCost + visaCost + mealsCost + extrasCost;
  const marginAmount = totalCost * (marginPercent / 100);
  const totalPrice = totalCost + marginAmount;

  let finalDiscount = discount;
  if (discountType === "percent") {
    finalDiscount = totalPrice * (discount / 100);
  }

  const finalPrice = Math.max(0, totalPrice - finalDiscount);

  return {
    flightCost,
    hotelCost,
    transferCost,
    visaCost,
    mealsCost,
    extrasCost,
    totalCost,
    marginPercent,
    marginAmount,
    totalPrice,
    discount,
    discountType,
    finalPrice,
  };
}

export async function publishPackage(id: string) {
  await delay(300);

  const index = packages.findIndex((p) => p.id === id);

  if (index === -1) {
    return { success: false, error: "Package not found" };
  }

  packages[index] = {
    ...packages[index],
    status: "published",
    updatedAt: new Date(),
  };

  revalidatePath("/dashboard/packages");
  revalidatePath(`/dashboard/packages/${id}`);

  return { success: true, data: packages[index] };
}

export async function archivePackage(id: string) {
  await delay(300);

  const index = packages.findIndex((p) => p.id === id);

  if (index === -1) {
    return { success: false, error: "Package not found" };
  }

  packages[index] = {
    ...packages[index],
    status: "archived",
    updatedAt: new Date(),
  };

  revalidatePath("/dashboard/packages");
  revalidatePath(`/dashboard/packages/${id}`);

  return { success: true, data: packages[index] };
}

export async function markPackageAsSold(id: string, clientId: string) {
  await delay(300);

  const index = packages.findIndex((p) => p.id === id);

  if (index === -1) {
    return { success: false, error: "Package not found" };
  }

  packages[index] = {
    ...packages[index],
    status: "sold",
    clientId,
    updatedAt: new Date(),
  };

  revalidatePath("/dashboard/packages");
  revalidatePath(`/dashboard/packages/${id}`);

  return { success: true, data: packages[index] };
}

export async function getPackageFlightDetails(charterFlights: PackageFlightBooking[]) {
  await delay(200);

  const flightDetails = [];

  for (const booking of charterFlights) {
    const { getFlightById } = await import("./flights.actions");
    const result = await getFlightById(booking.flightId);

    if (result.success && result.data) {
      flightDetails.push({
        booking,
        flight: result.data,
      });
    }
  }

  return { success: true, data: flightDetails };
}