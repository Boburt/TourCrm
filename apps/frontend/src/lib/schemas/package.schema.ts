import { z } from "zod";

export const PackageStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
  "sold",
]);

export const PackageFlightBookingSchema = z.object({
  id: z.string().uuid(),
  flightId: z.string().uuid(),
  seatsBooked: z.number().min(1, "At least 1 seat must be booked"),
  pricePerSeat: z.number().min(0),
  totalPrice: z.number().min(0),
  bookingDate: z.date(),
  passengers: z.array(z.object({
    name: z.string(),
    passportNumber: z.string().optional(),
    age: z.number().optional(),
  })).optional(),
  notes: z.string().optional(),
});

export const TransferSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["airport_hotel", "hotel_airport", "hotel_hotel", "custom"]),
  from: z.string().min(1, "From location is required"),
  to: z.string().min(1, "To location is required"),
  date: z.date(),
  time: z.string(),
  vehicleType: z.string().optional(),
  capacity: z.number().min(1).default(1),
  price: z.number().min(0),
  notes: z.string().optional(),
});

export const VisaSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["tourist", "business", "transit", "other"]),
  country: z.string().min(1, "Country is required"),
  duration: z.number().min(1),
  processingTime: z.number().min(1),
  price: z.number().min(0),
  requirements: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

export const MealSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["breakfast", "lunch", "dinner", "snack", "all_inclusive"]),
  description: z.string().optional(),
  date: z.date(),
  price: z.number().min(0),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export const ExtraServiceSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Service name is required"),
  description: z.string().optional(),
  category: z
    .enum(["insurance", "excursion", "guide", "equipment", "other"])
    .default("other"),
  price: z.number().min(0),
  quantity: z.number().min(1).default(1),
  notes: z.string().optional(),
});

export const PackagePricingSchema = z.object({
  flightCost: z.number().min(0).default(0),
  hotelCost: z.number().min(0).default(0),
  transferCost: z.number().min(0).default(0),
  visaCost: z.number().min(0).default(0),
  mealsCost: z.number().min(0).default(0),
  extrasCost: z.number().min(0).default(0),
  totalCost: z.number().min(0),
  marginPercent: z.number().min(0).default(20),
  marginAmount: z.number().min(0),
  totalPrice: z.number().min(0),
  discount: z.number().min(0).default(0),
  discountType: z.enum(["percent", "fixed"]).default("fixed"),
  finalPrice: z.number().min(0),
});

export const TourPackageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Package name is required"),
  description: z.string().optional(),
  status: PackageStatusSchema.default("draft"),
  destination: z.string().min(1, "Destination is required"),
  startDate: z.date(),
  endDate: z.date(),
  duration: z.number().min(1),
  maxParticipants: z.number().min(1).default(1),
  clientId: z.string().uuid().optional(),
  charterFlights: z.array(PackageFlightBookingSchema).default([]),
  hotelIds: z.array(z.string().uuid()).default([]),
  transfers: z.array(TransferSchema).default([]),
  visas: z.array(VisaSchema).default([]),
  meals: z.array(MealSchema).default([]),
  extras: z.array(ExtraServiceSchema).default([]),
  tourIds: z.array(z.string().uuid()).default([]),
  pricing: PackagePricingSchema,
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  termsAndConditions: z.string().optional(),
  cancellationPolicy: z.string().optional(),
  photos: z.array(z.string().url()).default([]),
  tags: z.array(z.string()).default([]),
  isPublic: z.boolean().default(false),
  createdBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreatePackageFlightBookingSchema = PackageFlightBookingSchema.omit({
  id: true,
});

export const CreateTourPackageSchema = TourPackageSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateTourPackageSchema = TourPackageSchema.partial().required({
  id: true,
});

export type TourPackage = z.infer<typeof TourPackageSchema>;
export type PackageStatus = z.infer<typeof PackageStatusSchema>;
export type PackageFlightBooking = z.infer<typeof PackageFlightBookingSchema>;
export type CreatePackageFlightBooking = z.infer<typeof CreatePackageFlightBookingSchema>;
export type Transfer = z.infer<typeof TransferSchema>;
export type Visa = z.infer<typeof VisaSchema>;
export type Meal = z.infer<typeof MealSchema>;
export type ExtraService = z.infer<typeof ExtraServiceSchema>;
export type PackagePricing = z.infer<typeof PackagePricingSchema>;
export type CreateTourPackage = z.infer<typeof CreateTourPackageSchema>;
export type UpdateTourPackage = z.infer<typeof UpdateTourPackageSchema>;