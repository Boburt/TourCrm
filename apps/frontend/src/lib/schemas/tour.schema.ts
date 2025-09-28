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
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }).optional(),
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
  meetingPointCoordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }).optional(),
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