"use server";

import { revalidatePath } from "next/cache";
import { mockRepresentatives, mockInspections } from "@/lib/mock-data";
import {
  RepresentativeSchema,
  CreateRepresentativeSchema,
  UpdateRepresentativeSchema,
  InspectionSchema,
  CreateInspectionSchema,
  UpdateInspectionSchema,
  type Representative,
  type CreateRepresentative,
  type UpdateRepresentative,
  type Inspection,
  type CreateInspection,
  type UpdateInspection,
} from "@/lib/schemas/representative.schema";

const representatives: Representative[] = [...mockRepresentatives];
const inspections: Inspection[] = [...mockInspections];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getRepresentatives() {
  await delay(300);
  return { success: true, data: representatives };
}

export async function getRepresentativeById(id: string) {
  await delay(200);
  const rep = representatives.find((r) => r.id === id);

  if (!rep) {
    return { success: false, error: "Representative not found" };
  }

  return { success: true, data: rep };
}

export async function createRepresentative(data: CreateRepresentative) {
  await delay(400);

  try {
    const validated = CreateRepresentativeSchema.parse(data);
    const newRep: Representative = {
      ...validated,
      id: crypto.randomUUID(),
      totalInspections: 0,
      averageRating: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    representatives.push(newRep);
    revalidatePath("/representatives");

    return { success: true, data: newRep };
  } catch (error) {
    return { success: false, error: "Invalid representative data" };
  }
}

export async function updateRepresentative(data: UpdateRepresentative) {
  await delay(400);

  try {
    const validated = UpdateRepresentativeSchema.parse(data);
    const index = representatives.findIndex((r) => r.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Representative not found" };
    }

    representatives[index] = {
      ...representatives[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/representatives");
    revalidatePath(`/representatives/${validated.id}`);

    return { success: true, data: representatives[index] };
  } catch (error) {
    return { success: false, error: "Invalid representative data" };
  }
}

export async function deleteRepresentative(id: string) {
  await delay(300);

  const index = representatives.findIndex((r) => r.id === id);

  if (index === -1) {
    return { success: false, error: "Representative not found" };
  }

  representatives.splice(index, 1);
  revalidatePath("/representatives");

  return { success: true };
}

export async function getInspections() {
  await delay(300);
  return { success: true, data: inspections };
}

export async function getInspectionById(id: string) {
  await delay(200);
  const inspection = inspections.find((i) => i.id === id);

  if (!inspection) {
    return { success: false, error: "Inspection not found" };
  }

  return { success: true, data: inspection };
}

export async function getInspectionsByRepresentative(representativeId: string) {
  await delay(250);
  const filtered = inspections.filter(
    (i) => i.representativeId === representativeId
  );
  return { success: true, data: filtered };
}

export async function getInspectionsByHotel(hotelId: string) {
  await delay(250);
  const filtered = inspections.filter((i) => i.hotelId === hotelId);
  return { success: true, data: filtered };
}

export async function createInspection(data: CreateInspection) {
  await delay(400);

  try {
    const validated = CreateInspectionSchema.parse(data);
    const newInspection: Inspection = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    inspections.push(newInspection);
    revalidatePath("/inspections");
    revalidatePath(`/representatives/${validated.representativeId}`);

    return { success: true, data: newInspection };
  } catch (error) {
    return { success: false, error: "Invalid inspection data" };
  }
}

export async function updateInspection(data: UpdateInspection) {
  await delay(400);

  try {
    const validated = UpdateInspectionSchema.parse(data);
    const index = inspections.findIndex((i) => i.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Inspection not found" };
    }

    inspections[index] = {
      ...inspections[index],
      ...validated,
    };

    revalidatePath("/inspections");
    revalidatePath(`/representatives/${inspections[index].representativeId}`);

    return { success: true, data: inspections[index] };
  } catch (error) {
    return { success: false, error: "Invalid inspection data" };
  }
}

export async function deleteInspection(id: string) {
  await delay(300);

  const index = inspections.findIndex((i) => i.id === id);

  if (index === -1) {
    return { success: false, error: "Inspection not found" };
  }

  const repId = inspections[index].representativeId;
  inspections.splice(index, 1);
  revalidatePath("/inspections");
  revalidatePath(`/representatives/${repId}`);

  return { success: true };
}
