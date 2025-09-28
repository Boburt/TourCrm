"use server";

import { revalidatePath } from "next/cache";
import { mockTours } from "@/lib/mock-data";
import {
  TourSchema,
  CreateTourSchema,
  UpdateTourSchema,
  type Tour,
  type CreateTour,
  type UpdateTour,
} from "@/lib/schemas/tour.schema";

let tours: Tour[] = [...mockTours];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getTours() {
  await delay(300);
  return { success: true, data: tours };
}

export async function getTourById(id: string) {
  await delay(200);
  const tour = tours.find((t) => t.id === id);

  if (!tour) {
    return { success: false, error: "Tour not found" };
  }

  return { success: true, data: tour };
}

export async function createTour(data: CreateTour) {
  await delay(500);

  try {
    const validated = CreateTourSchema.parse(data);
    const newTour: Tour = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    tours.push(newTour);
    revalidatePath("/tours");

    return { success: true, data: newTour };
  } catch (error) {
    return { success: false, error: "Invalid tour data" };
  }
}

export async function updateTour(data: UpdateTour) {
  await delay(400);

  try {
    const validated = UpdateTourSchema.parse(data);
    const index = tours.findIndex((t) => t.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Tour not found" };
    }

    tours[index] = {
      ...tours[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/tours");
    revalidatePath(`/tours/${validated.id}`);

    return { success: true, data: tours[index] };
  } catch (error) {
    return { success: false, error: "Invalid tour data" };
  }
}

export async function deleteTour(id: string) {
  await delay(300);

  const index = tours.findIndex((t) => t.id === id);

  if (index === -1) {
    return { success: false, error: "Tour not found" };
  }

  tours.splice(index, 1);
  revalidatePath("/tours");

  return { success: true };
}

export async function getToursByStatus(status: string) {
  await delay(250);
  const filtered = tours.filter((t) => t.status === status);
  return { success: true, data: filtered };
}

export async function getToursByGuide(guideId: string) {
  await delay(250);
  const filtered = tours.filter((t) => t.guideId === guideId);
  return { success: true, data: filtered };
}

export async function getToursByDateRange(startDate: Date, endDate: Date) {
  await delay(300);
  const filtered = tours.filter((t) => {
    const tourStart = new Date(t.date);
    return tourStart >= startDate && tourStart <= endDate;
  });
  return { success: true, data: filtered };
}

export async function addParticipantToTour(tourId: string, participantId: string) {
  await delay(300);

  const index = tours.findIndex((t) => t.id === tourId);

  if (index === -1) {
    return { success: false, error: "Tour not found" };
  }

  if (tours[index].participants.some((p) => p.id === participantId)) {
    return { success: false, error: "Participant already added" };
  }

  revalidatePath(`/tours/${tourId}`);

  return { success: true, data: tours[index] };
}