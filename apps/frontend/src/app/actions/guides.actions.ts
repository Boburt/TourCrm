"use server";

import { revalidatePath } from "next/cache";
import { mockGuides } from "@/lib/mock-data";
import {
  GuideSchema,
  CreateGuideSchema,
  UpdateGuideSchema,
  type Guide,
  type CreateGuide,
  type UpdateGuide,
} from "@/lib/schemas/guide.schema";

const guides: Guide[] = [...mockGuides];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getGuides() {
  await delay(300);
  return { success: true, data: guides };
}

export async function getGuideById(id: string) {
  await delay(200);
  const guide = guides.find((g) => g.id === id);

  if (!guide) {
    return { success: false, error: "Guide not found" };
  }

  return { success: true, data: guide };
}

export async function createGuide(data: CreateGuide) {
  await delay(400);

  try {
    const validated = CreateGuideSchema.parse(data);
    const newGuide: Guide = {
      ...validated,
      id: crypto.randomUUID(),
      rating: 0,
      totalTours: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    guides.push(newGuide);
    revalidatePath("/guides");

    return { success: true, data: newGuide };
  } catch (error) {
    return { success: false, error: "Invalid guide data" };
  }
}

export async function updateGuide(data: UpdateGuide) {
  await delay(400);

  try {
    const validated = UpdateGuideSchema.parse(data);
    const index = guides.findIndex((g) => g.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Guide not found" };
    }

    guides[index] = {
      ...guides[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/guides");
    revalidatePath(`/guides/${validated.id}`);

    return { success: true, data: guides[index] };
  } catch (error) {
    return { success: false, error: "Invalid guide data" };
  }
}

export async function deleteGuide(id: string) {
  await delay(300);

  const index = guides.findIndex((g) => g.id === id);

  if (index === -1) {
    return { success: false, error: "Guide not found" };
  }

  guides.splice(index, 1);
  revalidatePath("/guides");

  return { success: true };
}

export async function getGuidesByLanguage(language: string) {
  await delay(250);
  const filtered = guides.filter((g) => g.languages.includes(language));
  return { success: true, data: filtered };
}

export async function getAvailableGuides(date: Date) {
  await delay(300);
  const filtered = guides.filter((g) => g.status === "active");
  return { success: true, data: filtered };
}

export async function getGuidesBySpecialization(specialization: string) {
  await delay(250);
  const filtered = guides.filter((g) =>
    g.specializations.some((s) => s === specialization || s === "general")
  );
  return { success: true, data: filtered };
}
