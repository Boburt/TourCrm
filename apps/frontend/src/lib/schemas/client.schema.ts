import { z } from "zod";

export const ClientSegmentSchema = z.enum([
  "vip",
  "regular",
  "budget",
  "corporate",
  "family",
]);

export const ClientStatusSchema = z.enum(["active", "inactive", "blocked"]);

export const ClientPreferencesSchema = z.object({
  preferredDestinations: z.array(z.string()).default([]),
  budgetRange: z
    .object({
      min: z.number().min(0),
      max: z.number().min(0),
    })
    .optional(),
  travelStyle: z.enum(["luxury", "comfort", "budget", "adventure"]).optional(),
  accommodation: z.enum(["hotel", "resort", "apartment", "hostel"]).optional(),
  dietaryRestrictions: z.array(z.string()).default([]),
  specialRequirements: z.string().optional(),
  language: z.string().default("ru"),
});

export const ClientSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  middleName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is required"),
  passportNumber: z.string().optional(),
  dateOfBirth: z.date().optional(),
  nationality: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  segment: ClientSegmentSchema.default("regular"),
  status: ClientStatusSchema.default("active"),
  preferences: ClientPreferencesSchema.optional(),
  tags: z.array(z.string()).default([]),
  notes: z.string().optional(),
  loyaltyPoints: z.number().min(0).default(0),
  totalBookings: z.number().min(0).default(0),
  totalSpent: z.number().min(0).default(0),
  source: z
    .enum(["website", "phone", "email", "referral", "social", "other"])
    .default("website"),
  referredBy: z.string().optional(),
  assignedAgent: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateClientSchema = ClientSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalBookings: true,
  totalSpent: true,
  loyaltyPoints: true,
}).extend({
  segment: ClientSegmentSchema.optional().default("regular"),
  status: ClientStatusSchema.optional().default("active"),
  tags: z.array(z.string()).optional().default([]),
  source: z
    .enum(["website", "phone", "email", "referral", "social", "other"])
    .optional()
    .default("website"),
});

export const UpdateClientSchema = ClientSchema.partial()
  .required({ id: true })
  .extend({
    preferences: ClientPreferencesSchema.partial().optional(),
  });

export type Client = z.infer<typeof ClientSchema>;
export type ClientSegment = z.infer<typeof ClientSegmentSchema>;
export type ClientStatus = z.infer<typeof ClientStatusSchema>;
export type ClientPreferences = z.infer<typeof ClientPreferencesSchema>;
export type CreateClient = z.infer<typeof CreateClientSchema>;
export type UpdateClient = z.infer<typeof UpdateClientSchema>;
