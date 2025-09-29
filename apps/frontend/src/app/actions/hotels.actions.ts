"use server";

import { revalidatePath } from "next/cache";
import { mockHotels, mockRooms } from "@/lib/mock-data";
import {
  HotelSchema,
  CreateHotelSchema,
  UpdateHotelSchema,
  RoomSchema,
  CreateRoomSchema,
  UpdateRoomSchema,
  type Hotel,
  type CreateHotel,
  type UpdateHotel,
  type Room,
  type CreateRoom,
  type UpdateRoom,
} from "@/lib/schemas/hotel.schema";

const hotels: Hotel[] = [...mockHotels];
const rooms: Room[] = [...mockRooms];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getHotels() {
  await delay(300);
  return { success: true, data: hotels };
}

export async function getHotelById(id: string) {
  await delay(200);
  const hotel = hotels.find((h) => h.id === id);

  if (!hotel) {
    return { success: false, error: "Hotel not found" };
  }

  return { success: true, data: hotel };
}

export async function createHotel(data: CreateHotel) {
  await delay(400);

  try {
    const validated = CreateHotelSchema.parse(data);
    const newHotel: Hotel = {
      ...validated,
      id: crypto.randomUUID(),
      totalRooms: 0,
      availableRooms: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    hotels.push(newHotel);
    revalidatePath("/hotels");

    return { success: true, data: newHotel };
  } catch (error) {
    return { success: false, error: "Invalid hotel data" };
  }
}

export async function updateHotel(data: UpdateHotel) {
  await delay(400);

  try {
    const validated = UpdateHotelSchema.parse(data);
    const index = hotels.findIndex((h) => h.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Hotel not found" };
    }

    hotels[index] = {
      ...hotels[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/hotels");
    revalidatePath(`/hotels/${validated.id}`);

    return { success: true, data: hotels[index] };
  } catch (error) {
    return { success: false, error: "Invalid hotel data" };
  }
}

export async function deleteHotel(id: string) {
  await delay(300);

  const index = hotels.findIndex((h) => h.id === id);

  if (index === -1) {
    return { success: false, error: "Hotel not found" };
  }

  hotels.splice(index, 1);
  revalidatePath("/hotels");

  return { success: true };
}

export async function getRooms() {
  await delay(300);
  return { success: true, data: rooms };
}

export async function getRoomsByHotel(hotelId: string) {
  await delay(250);
  const filtered = rooms.filter((r) => r.hotelId === hotelId);
  return { success: true, data: filtered };
}

export async function getRoomById(id: string) {
  await delay(200);
  const room = rooms.find((r) => r.id === id);

  if (!room) {
    return { success: false, error: "Room not found" };
  }

  return { success: true, data: room };
}

export async function createRoom(data: CreateRoom) {
  await delay(400);

  try {
    const validated = CreateRoomSchema.parse(data);
    const newRoom: Room = {
      ...validated,
      id: crypto.randomUUID(),
      rentalPeriods: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    rooms.push(newRoom);
    revalidatePath("/rooms");
    revalidatePath(`/hotels/${validated.hotelId}`);

    return { success: true, data: newRoom };
  } catch (error) {
    return { success: false, error: "Invalid room data" };
  }
}

export async function updateRoom(data: UpdateRoom) {
  await delay(400);

  try {
    const validated = UpdateRoomSchema.parse(data);
    const index = rooms.findIndex((r) => r.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Room not found" };
    }

    rooms[index] = {
      ...rooms[index],
      ...validated,
      updatedAt: new Date(),
    };

    revalidatePath("/rooms");
    revalidatePath(`/hotels/${rooms[index].hotelId}`);

    return { success: true, data: rooms[index] };
  } catch (error) {
    return { success: false, error: "Invalid room data" };
  }
}

export async function deleteRoom(id: string) {
  await delay(300);

  const index = rooms.findIndex((r) => r.id === id);

  if (index === -1) {
    return { success: false, error: "Room not found" };
  }

  const hotelId = rooms[index].hotelId;
  rooms.splice(index, 1);
  revalidatePath("/rooms");
  revalidatePath(`/hotels/${hotelId}`);

  return { success: true };
}

export async function getAvailableRooms(
  hotelId: string,
  checkIn: Date,
  checkOut: Date
) {
  await delay(350);
  const filtered = rooms.filter(
    (r) => r.hotelId === hotelId && r.status === "available"
  );
  return { success: true, data: filtered };
}
