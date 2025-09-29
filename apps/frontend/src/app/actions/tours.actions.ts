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
  CreateTourRouteSchema,
  UpdateTourRouteSchema,
  type TourRoute,
  type CreateTourRoute,
  type UpdateTourRoute,
  CreateTourBookingSchema,
  UpdateTourBookingSchema,
  type TourBooking,
  type CreateTourBooking,
  type UpdateTourBooking,
} from "@/lib/schemas/tour.schema";

const tours: Tour[] = [...mockTours];
const tourRoutes: TourRoute[] = [];
const tourBookings: TourBooking[] = [];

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
    const newTour = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Tour;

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

export async function addParticipantToTour(
  tourId: string,
  participantId: string
) {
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

export async function getTourRoutes(tourId: string) {
  await delay(250);
  const filtered = tourRoutes.filter((r) => r.tourId === tourId);
  return { success: true, data: filtered };
}

export async function createTourRoute(data: CreateTourRoute) {
  await delay(400);

  try {
    const validated = CreateTourRouteSchema.parse(data);
    const newRoute = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as TourRoute;

    tourRoutes.push(newRoute);
    revalidatePath(`/tours/${data.tourId}`);

    return { success: true, data: newRoute };
  } catch (error) {
    return { success: false, error: "Invalid route data" };
  }
}

export async function updateTourRoute(data: UpdateTourRoute) {
  await delay(400);

  try {
    const validated = UpdateTourRouteSchema.parse(data);
    const index = tourRoutes.findIndex((r) => r.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Route not found" };
    }

    tourRoutes[index] = {
      ...tourRoutes[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath(`/tours/${tourRoutes[index].tourId}`);

    return { success: true, data: tourRoutes[index] };
  } catch (error) {
    return { success: false, error: "Invalid route data" };
  }
}

export async function deleteTourRoute(id: string) {
  await delay(300);

  const index = tourRoutes.findIndex((r) => r.id === id);

  if (index === -1) {
    return { success: false, error: "Route not found" };
  }

  const tourId = tourRoutes[index].tourId;
  tourRoutes.splice(index, 1);
  revalidatePath(`/tours/${tourId}`);

  return { success: true };
}

export async function getTourBookings(tourId: string) {
  await delay(250);
  const filtered = tourBookings.filter((b) => b.tourId === tourId);
  return { success: true, data: filtered };
}

export async function createTourBooking(data: CreateTourBooking) {
  await delay(400);

  try {
    const validated = CreateTourBookingSchema.parse(data);
    const newBooking = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as TourBooking;

    tourBookings.push(newBooking);
    revalidatePath(`/tours/${data.tourId}`);

    return { success: true, data: newBooking };
  } catch (error) {
    return { success: false, error: "Invalid booking data" };
  }
}

export async function updateTourBooking(data: UpdateTourBooking) {
  await delay(400);

  try {
    const validated = UpdateTourBookingSchema.parse(data);
    const index = tourBookings.findIndex((b) => b.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Booking not found" };
    }

    tourBookings[index] = {
      ...tourBookings[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath(`/tours/${tourBookings[index].tourId}`);

    return { success: true, data: tourBookings[index] };
  } catch (error) {
    return { success: false, error: "Invalid booking data" };
  }
}

export async function deleteTourBooking(id: string) {
  await delay(300);

  const index = tourBookings.findIndex((b) => b.id === id);

  if (index === -1) {
    return { success: false, error: "Booking not found" };
  }

  const tourId = tourBookings[index].tourId;
  tourBookings.splice(index, 1);
  revalidatePath(`/tours/${tourId}`);

  return { success: true };
}

export async function getTourBookingsByType(tourId: string, type: string) {
  await delay(250);
  const filtered = tourBookings.filter(
    (b) => b.tourId === tourId && b.type === type
  );
  return { success: true, data: filtered };
}
