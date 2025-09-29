import { z } from "zod";

export const RepresentativeStatusSchema = z.enum([
  "active",
  "inactive",
  "on_leave",
]);

export const InspectionStatusSchema = z.enum([
  "clean",
  "needs_cleaning",
  "needs_repair",
  "maintenance_required",
]);

export const InspectionSchema = z.object({
  id: z.string().uuid(),
  representativeId: z.string().uuid(),
  hotelId: z.string().uuid(),
  roomId: z.string().uuid(),
  date: z.date().default(() => new Date()),
  status: InspectionStatusSchema,
  cleanliness: z.number().min(1).max(5).default(5),
  amenities: z.number().min(1).max(5).default(5),
  maintenance: z.number().min(1).max(5).default(5),
  overallRating: z.number().min(1).max(5).default(5),
  issues: z
    .array(
      z.object({
        type: z.enum(["cleaning", "maintenance", "amenity", "other"]),
        description: z.string().min(1),
        priority: z.enum(["low", "medium", "high", "urgent"]),
        resolved: z.boolean().default(false),
      })
    )
    .default([]),
  photos: z
    .array(
      z.object({
        url: z.string().url(),
        caption: z.string().optional(),
      })
    )
    .default([]),
  notes: z.string().optional(),
  nextInspectionDate: z.date().optional(),
  completedAt: z.date().optional(),
  createdAt: z.date().default(() => new Date()),
});

export const RepresentativeSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  middleName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  photo: z.string().url().optional(),
  dateOfBirth: z.date().optional(),
  status: RepresentativeStatusSchema.default("active"),
  assignedHotels: z.array(z.string().uuid()).default([]),
  languages: z.array(z.string()).default(["ru"]),
  totalInspections: z.number().min(0).default(0),
  averageRating: z.number().min(0).max(5).default(0),
  emergencyContact: z
    .object({
      name: z.string(),
      phone: z.string(),
      relationship: z.string().optional(),
    })
    .optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  salary: z.number().min(0).optional(),
  hireDate: z.date().optional(),
  notes: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateRepresentativeSchema = RepresentativeSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalInspections: true,
  averageRating: true,
});

export const UpdateRepresentativeSchema =
  RepresentativeSchema.partial().required({ id: true });

export const CreateInspectionSchema = InspectionSchema.omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const UpdateInspectionSchema = InspectionSchema.partial().required({
  id: true,
});

export type Representative = z.infer<typeof RepresentativeSchema>;
export type RepresentativeStatus = z.infer<typeof RepresentativeStatusSchema>;
export type Inspection = z.infer<typeof InspectionSchema>;
export type InspectionStatus = z.infer<typeof InspectionStatusSchema>;
export type CreateRepresentative = z.infer<typeof CreateRepresentativeSchema>;
export type UpdateRepresentative = z.infer<typeof UpdateRepresentativeSchema>;
export type CreateInspection = z.infer<typeof CreateInspectionSchema>;
export type UpdateInspection = z.infer<typeof UpdateInspectionSchema>;
