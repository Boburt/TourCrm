"use server";

import { revalidatePath } from "next/cache";
import { mockAttractions } from "@/lib/mock-data";
import {
  AttractionSchema,
  CreateAttractionSchema,
  UpdateAttractionSchema,
  type Attraction,
  type CreateAttraction,
  type UpdateAttraction,
} from "@/lib/schemas/tour.schema";

const attractions: Attraction[] = [...mockAttractions];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getAttractions() {
  await delay(300);
  return { success: true, data: attractions };
}

export async function getAttractionById(id: string) {
  await delay(200);
  const attraction = attractions.find((a) => a.id === id);

  if (!attraction) {
    return { success: false, error: "Attraction not found" };
  }

  return { success: true, data: attraction };
}

export async function createAttraction(data: CreateAttraction) {
  await delay(500);

  try {
    const validated = CreateAttractionSchema.parse(data);
    const newAttraction = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Attraction;

    attractions.push(newAttraction);
    revalidatePath("/attractions");

    return { success: true, data: newAttraction };
  } catch (error) {
    return { success: false, error: "Invalid attraction data" };
  }
}

export async function updateAttraction(data: UpdateAttraction) {
  await delay(400);

  try {
    const validated = UpdateAttractionSchema.parse(data);
    const index = attractions.findIndex((a) => a.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Attraction not found" };
    }

    attractions[index] = {
      ...attractions[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/attractions");
    revalidatePath(`/attractions/${validated.id}`);

    return { success: true, data: attractions[index] };
  } catch (error) {
    return { success: false, error: "Invalid attraction data" };
  }
}

export async function deleteAttraction(id: string) {
  await delay(300);

  const index = attractions.findIndex((a) => a.id === id);

  if (index === -1) {
    return { success: false, error: "Attraction not found" };
  }

  attractions.splice(index, 1);
  revalidatePath("/attractions");

  return { success: true };
}

export async function getAttractionsByCategory(category: string) {
  await delay(250);
  const filtered = attractions.filter((a) => a.category === category);
  return { success: true, data: filtered };
}

export async function getActiveAttractions() {
  await delay(250);
  const filtered = attractions.filter((a) => a.isActive);
  return { success: true, data: filtered };
}

export async function searchAttractions(query: string) {
  await delay(300);
  const lowercaseQuery = query.toLowerCase();
  const filtered = attractions.filter(
    (a) =>
      a.name.toLowerCase().includes(lowercaseQuery) ||
      a.description?.toLowerCase().includes(lowercaseQuery)
  );
  return { success: true, data: filtered };
}
