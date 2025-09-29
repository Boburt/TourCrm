import { z } from "zod";

export const GuideStatusSchema = z.enum(["active", "inactive", "on_leave"]);

export const GuideSpecializationSchema = z.enum([
  "historical",
  "cultural",
  "adventure",
  "nature",
  "culinary",
  "city",
  "museum",
  "general",
]);

export const GuideSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  middleName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  photo: z.string().url().optional(),
  dateOfBirth: z.date().optional(),
  languages: z
    .array(z.string())
    .min(1, "At least one language is required")
    .default(["ru"]),
  specializations: z.array(GuideSpecializationSchema).default(["general"]),
  licenseNumber: z.string().optional(),
  certifications: z.array(z.string()).default([]),
  experience: z.number().min(0).default(0),
  rating: z.number().min(0).max(5).default(0),
  totalTours: z.number().min(0).default(0),
  bio: z.string().optional(),
  status: GuideStatusSchema.default("active"),
  availability: z
    .array(
      z.object({
        date: z.date(),
        available: z.boolean(),
      })
    )
    .default([]),
  salary: z.number().min(0).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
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
  notes: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateGuideSchema = GuideSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalTours: true,
  rating: true,
});

export const UpdateGuideSchema = GuideSchema.partial().required({ id: true });

export type Guide = z.infer<typeof GuideSchema>;
export type GuideStatus = z.infer<typeof GuideStatusSchema>;
export type GuideSpecialization = z.infer<typeof GuideSpecializationSchema>;
export type CreateGuide = z.infer<typeof CreateGuideSchema>;
export type UpdateGuide = z.infer<typeof UpdateGuideSchema>;
