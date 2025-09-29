import { z } from "zod";

export const HotelCategorySchema = z.enum([
  "luxury",
  "upscale",
  "midscale",
  "economy",
  "budget",
]);

export const HotelStatusSchema = z.enum([
  "active",
  "inactive",
  "under_renovation",
]);

export const HotelAmenitySchema = z.enum([
  "wifi",
  "parking",
  "pool",
  "gym",
  "spa",
  "restaurant",
  "bar",
  "room_service",
  "concierge",
  "laundry",
  "business_center",
  "conference_room",
  "airport_shuttle",
  "pet_friendly",
]);

export const HotelContactSchema = z.object({
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Invalid email address"),
  website: z.string().url().optional(),
  manager: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

export const HotelAddressSchema = z.object({
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  region: z.string().optional(),
  country: z.string().min(1, "Country is required"),
  postalCode: z.string().optional(),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const RoomTypeSchema = z.enum([
  "single",
  "double",
  "twin",
  "triple",
  "suite",
  "family",
  "deluxe",
  "presidential",
]);

export const RoomStatusSchema = z.enum([
  "available",
  "occupied",
  "maintenance",
  "reserved",
]);

export const RentalPeriodSchema = z.object({
  id: z.string().uuid(),
  startDate: z.date(),
  endDate: z.date(),
  pricePerNight: z.number().min(0),
  totalPrice: z.number().min(0),
  status: z
    .enum(["reserved", "confirmed", "completed", "cancelled"])
    .default("reserved"),
  notes: z.string().optional(),
});

export const RoomConfigurationSchema = z.object({
  bedCount: z.number().min(2).max(6),
  roomCount: z.number().min(0),
  roomType: RoomTypeSchema.optional(),
  pricePerNight: z.number().min(0).optional(),
});

export const HotelSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Hotel name is required"),
  description: z.string().optional(),
  category: HotelCategorySchema.default("midscale"),
  stars: z.number().min(1).max(5).optional(),
  status: HotelStatusSchema.default("active"),
  address: HotelAddressSchema,
  contact: HotelContactSchema,
  amenities: z.array(HotelAmenitySchema).default([]),
  photos: z.array(z.string().url()).default([]),
  totalRooms: z.number().min(0).default(0),
  availableRooms: z.number().min(0).default(0),
  roomConfigurations: z.array(RoomConfigurationSchema).default([]),
  rentalType: z
    .enum(["full_hotel", "block_booking", "individual_rooms"])
    .default("individual_rooms"),
  checkInTime: z.string().default("14:00"),
  checkOutTime: z.string().default("12:00"),
  cancellationPolicy: z.string().optional(),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  assignedRepresentative: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const RoomSchema = z.object({
  id: z.string().uuid(),
  hotelId: z.string().uuid(),
  roomNumber: z.string().min(1, "Room number is required"),
  type: RoomTypeSchema,
  description: z.string().optional(),
  floor: z.number().min(0).optional(),
  capacity: z.number().min(1).default(2),
  size: z.number().min(0).optional(),
  bedCount: z.number().min(1).max(6).default(2),
  beds: z
    .object({
      single: z.number().min(0).default(0),
      double: z.number().min(0).default(0),
      kingSize: z.number().min(0).default(0),
    })
    .default({ single: 0, double: 1, kingSize: 0 }),
  amenities: z.array(z.string()).default([]),
  photos: z.array(z.string().url()).default([]),
  pricePerNight: z.number().min(0),
  status: RoomStatusSchema.default("available"),
  rentalPeriods: z.array(RentalPeriodSchema).default([]),
  lastInspection: z.date().optional(),
  notes: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateHotelSchema = HotelSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalRooms: true,
  availableRooms: true,
});

export const UpdateHotelSchema = HotelSchema.partial().required({ id: true });

export const CreateRoomSchema = RoomSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  rentalPeriods: true,
});

export const UpdateRoomSchema = RoomSchema.partial().required({ id: true });

export type RoomConfiguration = z.infer<typeof RoomConfigurationSchema>;
export type Hotel = z.infer<typeof HotelSchema>;
export type HotelCategory = z.infer<typeof HotelCategorySchema>;
export type HotelStatus = z.infer<typeof HotelStatusSchema>;
export type HotelAmenity = z.infer<typeof HotelAmenitySchema>;
export type HotelContact = z.infer<typeof HotelContactSchema>;
export type HotelAddress = z.infer<typeof HotelAddressSchema>;
export type RentalPeriod = z.infer<typeof RentalPeriodSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type RoomType = z.infer<typeof RoomTypeSchema>;
export type RoomStatus = z.infer<typeof RoomStatusSchema>;
export type CreateHotel = z.infer<typeof CreateHotelSchema>;
export type UpdateHotel = z.infer<typeof UpdateHotelSchema>;
export type CreateRoom = z.infer<typeof CreateRoomSchema>;
export type UpdateRoom = z.infer<typeof UpdateRoomSchema>;
