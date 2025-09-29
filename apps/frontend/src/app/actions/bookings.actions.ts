"use server";

import { revalidatePath } from "next/cache";
import { mockBookings } from "@/lib/mock-data";
import {
  BookingSchema,
  CreateBookingSchema,
  UpdateBookingSchema,
  type Booking,
  type CreateBooking,
  type UpdateBooking,
} from "@/lib/schemas/booking.schema";

const bookings: Booking[] = [...mockBookings];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getBookings() {
  await delay(300);
  return { success: true, data: bookings };
}

export async function getBookingById(id: string) {
  await delay(200);
  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return { success: false, error: "Booking not found" };
  }

  return { success: true, data: booking };
}

export async function createBooking(data: CreateBooking) {
  await delay(500);

  try {
    const validated = CreateBookingSchema.parse(data);
    const newBooking: Booking = {
      ...validated,
      id: crypto.randomUUID(),
      bookingNumber: `BK${Date.now().toString().slice(-8)}`,
      paidAmount: 0,
      payments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    bookings.push(newBooking);
    revalidatePath("/bookings");

    return { success: true, data: newBooking };
  } catch (error) {
    return { success: false, error: "Invalid booking data" };
  }
}

export async function updateBooking(data: UpdateBooking) {
  await delay(400);

  try {
    const validated = UpdateBookingSchema.parse(data);
    const index = bookings.findIndex((b) => b.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Booking not found" };
    }

    bookings[index] = {
      ...bookings[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${validated.id}`);

    return { success: true, data: bookings[index] };
  } catch (error) {
    return { success: false, error: "Invalid booking data" };
  }
}

export async function deleteBooking(id: string) {
  await delay(300);

  const index = bookings.findIndex((b) => b.id === id);

  if (index === -1) {
    return { success: false, error: "Booking not found" };
  }

  bookings.splice(index, 1);
  revalidatePath("/bookings");

  return { success: true };
}

export async function getBookingsByClient(clientId: string) {
  await delay(250);
  const filtered = bookings.filter((b) => b.clientId === clientId);
  return { success: true, data: filtered };
}

export async function getBookingsByStatus(status: string) {
  await delay(200);
  const filtered = bookings.filter((b) => b.status === status);
  return { success: true, data: filtered };
}

export async function getBookingsByDateRange(startDate: Date, endDate: Date) {
  await delay(250);
  const filtered = bookings.filter((b) => {
    const checkIn = new Date(b.checkInDate);
    return checkIn >= startDate && checkIn <= endDate;
  });
  return { success: true, data: filtered };
}
