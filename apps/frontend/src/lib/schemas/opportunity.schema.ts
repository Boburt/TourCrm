import { z } from "zod";

export const OpportunityStageEnum = z.enum([
  "prospecting",
  "qualification",
  "needs_analysis",
  "value_proposition",
  "proposal",
  "negotiation",
  "closed_won",
  "closed_lost"
]);

export const OpportunityProbabilityEnum = z.enum([
  "10",
  "25",
  "50",
  "75",
  "90",
  "100",
  "0"
]);

export const OpportunitySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  stage: OpportunityStageEnum,
  probability: z.number().min(0).max(100),
  amount: z.number(),
  expectedRevenue: z.number(),
  closeDate: z.date(),
  leadId: z.string().uuid().optional(),
  lead: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    email: z.string().email(),
    company: z.string().optional()
  }).optional(),
  clientId: z.string().uuid().optional(),
  client: z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    phone: z.string().optional()
  }).optional(),
  assignedToId: z.string().uuid(),
  assignedTo: z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    avatar: z.string().optional()
  }).optional(),
  notes: z.string().optional(),
  competitors: z.array(z.string()).default([]),
  products: z.array(z.object({
    id: z.string(),
    name: z.string(),
    quantity: z.number(),
    price: z.number()
  })).default([]),
  activities: z.array(z.object({
    id: z.string().uuid(),
    type: z.enum(["call", "email", "meeting", "task", "note"]),
    subject: z.string(),
    description: z.string().optional(),
    date: z.date(),
    completed: z.boolean()
  })).default([]),
  createdAt: z.date(),
  updatedAt: z.date(),
  closedAt: z.date().optional(),
  lostReason: z.string().optional(),
  wonDetails: z.string().optional(),
  tags: z.array(z.string()).default([]),
  customFields: z.record(z.string(), z.any()).default({})
});

export type Opportunity = z.infer<typeof OpportunitySchema>;
export type OpportunityStage = z.infer<typeof OpportunityStageEnum>;

export const CreateOpportunitySchema = OpportunitySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lead: true,
  client: true,
  assignedTo: true,
  expectedRevenue: true
});

export const UpdateOpportunitySchema = CreateOpportunitySchema.partial();

export type CreateOpportunity = z.infer<typeof CreateOpportunitySchema>;
export type UpdateOpportunity = z.infer<typeof UpdateOpportunitySchema>;

export const stageConfig: Record<OpportunityStage, { label: string; probability: number; color: string }> = {
  prospecting: { label: "Prospecting", probability: 10, color: "bg-slate-500" },
  qualification: { label: "Qualification", probability: 25, color: "bg-blue-500" },
  needs_analysis: { label: "Needs Analysis", probability: 40, color: "bg-indigo-500" },
  value_proposition: { label: "Value Proposition", probability: 50, color: "bg-purple-500" },
  proposal: { label: "Proposal", probability: 75, color: "bg-yellow-500" },
  negotiation: { label: "Negotiation", probability: 90, color: "bg-orange-500" },
  closed_won: { label: "Closed Won", probability: 100, color: "bg-green-500" },
  closed_lost: { label: "Closed Lost", probability: 0, color: "bg-red-500" }
};