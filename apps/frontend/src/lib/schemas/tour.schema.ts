import { z } from "zod";

export const TourStatusSchema = z.enum([
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
]);

export const TourTypeSchema = z.enum([
  "city",
  "museum",
  "nature",
  "adventure",
  "cultural",
  "culinary",
  "shopping",
  "custom",
]);

export const TourPointSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Point name is required"),
  description: z.string().optional(),
  duration: z.number().min(0),
  order: z.number().min(0),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const TourParticipantSchema = z.object({
  id: z.string().uuid(),
  bookingId: z.string().uuid(),
  clientId: z.string().uuid(),
  guestId: z.string().uuid(),
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  specialRequirements: z.string().optional(),
  attended: z.boolean().default(false),
});

export const TourSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Tour name is required"),
  description: z.string().optional(),
  type: TourTypeSchema.default("city"),
  status: TourStatusSchema.default("scheduled"),
  guideId: z.string().uuid(),
  date: z.date(),
  startTime: z.string(),
  endTime: z.string(),
  duration: z.number().min(0),
  meetingPoint: z.string().min(1, "Meeting point is required"),
  meetingPointCoordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  route: z.array(TourPointSchema).default([]),
  participants: z.array(TourParticipantSchema).default([]),
  maxParticipants: z.number().min(1).default(20),
  minParticipants: z.number().min(1).default(1),
  pricePerPerson: z.number().min(0),
  totalPrice: z.number().min(0),
  languages: z.array(z.string()).default(["ru"]),
  difficulty: z.enum(["easy", "moderate", "difficult"]).default("easy"),
  included: z.array(z.string()).default([]),
  notIncluded: z.array(z.string()).default([]),
  requirements: z.array(z.string()).default([]),
  transportation: z.string().optional(),
  photos: z.array(z.string().url()).default([]),
  cancellationPolicy: z.string().optional(),
  weatherDependent: z.boolean().default(false),
  notes: z.string().optional(),
  createdBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateTourSchema = TourSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  participants: true,
});

export const UpdateTourSchema = TourSchema.partial().required({ id: true });

export type Tour = z.infer<typeof TourSchema>;
export type TourStatus = z.infer<typeof TourStatusSchema>;
export type TourType = z.infer<typeof TourTypeSchema>;
export type TourPoint = z.infer<typeof TourPointSchema>;
export type TourParticipant = z.infer<typeof TourParticipantSchema>;
export type CreateTour = z.infer<typeof CreateTourSchema>;
export type UpdateTour = z.infer<typeof UpdateTourSchema>;

export const AttractionCategorySchema = z.enum([
  "historical",
  "museum",
  "nature",
  "religious",
  "entertainment",
  "shopping",
  "restaurant",
  "monument",
  "park",
  "other",
]);

export const AttractionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Attraction name is required"),
  description: z.string().optional(),
  category: AttractionCategorySchema.default("historical"),
  address: z.string().optional(),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  photos: z.array(z.string().url()).default([]),
  entryFee: z.number().min(0).default(0),
  openingHours: z.string().optional(),
  website: z.string().url().optional(),
  phone: z.string().optional(),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().min(0).default(0),
  visitDuration: z.number().min(0).optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateAttractionSchema = AttractionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateAttractionSchema = AttractionSchema.partial().required({
  id: true,
});

export const TourRouteSchema = z.object({
  id: z.string().uuid(),
  tourId: z.string().uuid(),
  name: z.string().min(1, "Route name is required"),
  description: z.string().optional(),
  pointsOfInterest: z.array(TourPointSchema).default([]),
  totalDistance: z.number().min(0).optional(),
  totalDuration: z.number().min(0),
  transportation: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateTourRouteSchema = TourRouteSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateTourRouteSchema = TourRouteSchema.partial().required({
  id: true,
});

export const TourBookingTypeSchema = z.enum([
  "transport",
  "guide",
  "attraction",
  "meal",
  "other",
]);

export const TourBookingStatusSchema = z.enum([
  "pending",
  "confirmed",
  "cancelled",
  "completed",
]);

export const TourBookingSchema = z.object({
  id: z.string().uuid(),
  tourId: z.string().uuid(),
  type: TourBookingTypeSchema,
  status: TourBookingStatusSchema.default("pending"),
  resourceId: z.string().uuid(),
  resourceName: z.string().min(1),
  date: z.date(),
  startTime: z.string(),
  endTime: z.string(),
  quantity: z.number().min(1).default(1),
  pricePerUnit: z.number().min(0),
  totalPrice: z.number().min(0),
  notes: z.string().optional(),
  createdBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateTourBookingSchema = TourBookingSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateTourBookingSchema = TourBookingSchema.partial().required({
  id: true,
});

export type Attraction = z.infer<typeof AttractionSchema>;
export type AttractionCategory = z.infer<typeof AttractionCategorySchema>;
export type CreateAttraction = z.infer<typeof CreateAttractionSchema>;
export type UpdateAttraction = z.infer<typeof UpdateAttractionSchema>;

export type TourRoute = z.infer<typeof TourRouteSchema>;
export type CreateTourRoute = z.infer<typeof CreateTourRouteSchema>;
export type UpdateTourRoute = z.infer<typeof UpdateTourRouteSchema>;

export type TourBooking = z.infer<typeof TourBookingSchema>;
export type TourBookingType = z.infer<typeof TourBookingTypeSchema>;
export type TourBookingStatus = z.infer<typeof TourBookingStatusSchema>;
export type CreateTourBooking = z.infer<typeof CreateTourBookingSchema>;
export type UpdateTourBooking = z.infer<typeof UpdateTourBookingSchema>;
