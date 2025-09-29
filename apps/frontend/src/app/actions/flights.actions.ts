"use server";

import { revalidatePath } from "next/cache";
import { mockFlights } from "@/lib/mock-data";
import {
  flightSchema,
  createFlightSchema,
  updateFlightSchema,
  type Flight,
  type CreateFlightInput,
  type UpdateFlightInput,
} from "@/lib/schemas/flight.schema";

const flights: Flight[] = [...mockFlights];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getFlights() {
  await delay(300);
  return { success: true, data: flights };
}

export async function getFlightById(id: string) {
  await delay(200);
  const flight = flights.find((f) => f.id === id);

  if (!flight) {
    return { success: false, error: "Flight not found" };
  }

  return { success: true, data: flight };
}

export async function createFlight(data: CreateFlightInput) {
  await delay(400);

  try {
    const validated = createFlightSchema.parse(data);
    const newFlight: Flight = {
      ...validated,
      id: crypto.randomUUID(),
      availableSeats: validated.totalSeats,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    flights.push(newFlight);
    revalidatePath("/flights");

    return { success: true, data: newFlight };
  } catch (error) {
    return { success: false, error: "Invalid flight data" };
  }
}

export async function updateFlight(data: UpdateFlightInput) {
  await delay(400);

  try {
    const validated = updateFlightSchema.parse(data);
    const index = flights.findIndex((f) => f.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Flight not found" };
    }

    flights[index] = {
      ...flights[index],
      ...validated,
      updatedAt: new Date().toISOString(),
    };

    revalidatePath("/flights");
    revalidatePath(`/flights/${validated.id}`);

    return { success: true, data: flights[index] };
  } catch (error) {
    return { success: false, error: "Invalid flight data" };
  }
}

export async function deleteFlight(id: string) {
  await delay(300);

  const index = flights.findIndex((f) => f.id === id);

  if (index === -1) {
    return { success: false, error: "Flight not found" };
  }

  flights.splice(index, 1);
  revalidatePath("/flights");

  return { success: true };
}

export async function bookFlightSeats(flightId: string, seats: number) {
  await delay(350);

  const index = flights.findIndex((f) => f.id === flightId);

  if (index === -1) {
    return { success: false, error: "Flight not found" };
  }

  const flight = flights[index];

  if (flight.availableSeats < seats) {
    return { success: false, error: "Not enough available seats" };
  }

  flights[index] = {
    ...flight,
    availableSeats: flight.availableSeats - seats,
    updatedAt: new Date().toISOString(),
  };

  revalidatePath("/flights");
  revalidatePath(`/flights/${flightId}`);

  return { success: true, data: flights[index] };
}

export async function getAvailableFlights(origin?: string, destination?: string) {
  await delay(300);

  let filtered = flights.filter((f) => f.status === "active" && f.availableSeats > 0);

  if (origin) {
    filtered = filtered.filter((f) => f.origin.toLowerCase().includes(origin.toLowerCase()));
  }

  if (destination) {
    filtered = filtered.filter((f) => f.destination.toLowerCase().includes(destination.toLowerCase()));
  }

  return { success: true, data: filtered };
}