import { z } from "zod";

export const LeadStatusEnum = z.enum([
  "new",
  "contacted",
  "qualified",
  "unqualified",
  "converted",
  "lost"
]);

export const LeadSourceEnum = z.enum([
  "website",
  "social_media",
  "email",
  "phone",
  "referral",
  "event",
  "advertisement",
  "other"
]);

export const LeadSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  source: LeadSourceEnum,
  status: LeadStatusEnum,
  notes: z.string().optional(),
  assignedToId: z.string().uuid().optional(),
  assignedTo: z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    avatar: z.string().optional()
  }).optional(),
  interests: z.array(z.string()).default([]),
  budget: z.number().optional(),
  expectedCloseDate: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  lastContactedAt: z.date().optional(),
  convertedToOpportunityId: z.string().uuid().optional(),
  tags: z.array(z.string()).default([]),
  customFields: z.record(z.string(), z.any()).default({})
});

export type Lead = z.infer<typeof LeadSchema>;
export type LeadStatus = z.infer<typeof LeadStatusEnum>;
export type LeadSource = z.infer<typeof LeadSourceEnum>;

export const CreateLeadSchema = LeadSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  assignedTo: true
});

export const UpdateLeadSchema = CreateLeadSchema.partial();

export type CreateLead = z.infer<typeof CreateLeadSchema>;
export type UpdateLead = z.infer<typeof UpdateLeadSchema>;