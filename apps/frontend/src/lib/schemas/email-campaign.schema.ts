import { z } from "zod";

export const CampaignStatus = {
  DRAFT: "draft",
  SCHEDULED: "scheduled",
  SENDING: "sending",
  SENT: "sent",
  PAUSED: "paused",
  CANCELLED: "cancelled"
} as const;

export const CampaignType = {
  NEWSLETTER: "newsletter",
  PROMOTIONAL: "promotional",
  TRANSACTIONAL: "transactional",
  WELCOME: "welcome",
  REMINDER: "reminder"
} as const;

export const AudienceSegment = {
  ALL_CLIENTS: "all_clients",
  NEW_CLIENTS: "new_clients",
  VIP_CLIENTS: "vip_clients",
  INACTIVE_CLIENTS: "inactive_clients",
  BIRTHDAY_MONTH: "birthday_month",
  RECENT_BOOKINGS: "recent_bookings"
} as const;

export const emailTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  subject: z.string(),
  htmlContent: z.string(),
  textContent: z.string().optional(),
  type: z.enum(Object.values(CampaignType) as [string, ...string[]]),
  variables: z.array(z.string()).default([]),
  createdAt: z.date(),
  updatedAt: z.date()
});

export const emailCampaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  subject: z.string(),
  templateId: z.string().optional(),
  htmlContent: z.string(),
  textContent: z.string().optional(),
  type: z.enum(Object.values(CampaignType) as [string, ...string[]]),
  status: z.enum(Object.values(CampaignStatus) as [string, ...string[]]),
  audienceSegment: z.enum(Object.values(AudienceSegment) as [string, ...string[]]),
  audienceCount: z.number().default(0),

  // Schedule
  scheduledAt: z.date().optional(),
  sentAt: z.date().optional(),

  // Tracking metrics
  sent: z.number().default(0),
  delivered: z.number().default(0),
  opened: z.number().default(0),
  clicked: z.number().default(0),
  bounced: z.number().default(0),
  unsubscribed: z.number().default(0),
  complained: z.number().default(0),

  // Rates
  openRate: z.number().default(0),
  clickRate: z.number().default(0),
  bounceRate: z.number().default(0),
  unsubscribeRate: z.number().default(0),
  conversionRate: z.number().default(0),

  // Settings
  fromName: z.string(),
  fromEmail: z.string().email(),
  replyTo: z.string().email().optional(),

  createdAt: z.date(),
  updatedAt: z.date(),
  createdBy: z.string()
});

export const campaignAnalyticsSchema = z.object({
  campaignId: z.string(),

  // Time series data
  hourlyStats: z.array(z.object({
    hour: z.date(),
    sent: z.number(),
    opened: z.number(),
    clicked: z.number()
  })).default([]),

  // Device stats
  deviceStats: z.object({
    desktop: z.number(),
    mobile: z.number(),
    tablet: z.number(),
    other: z.number()
  }),

  // Client stats
  clientStats: z.object({
    windows: z.number(),
    mac: z.number(),
    linux: z.number(),
    ios: z.number(),
    android: z.number(),
    other: z.number()
  }),

  // Link clicks
  linkClicks: z.array(z.object({
    url: z.string(),
    clicks: z.number(),
    uniqueClicks: z.number()
  })).default([]),

  // Geographic stats
  geoStats: z.array(z.object({
    country: z.string(),
    region: z.string().optional(),
    city: z.string().optional(),
    opens: z.number(),
    clicks: z.number()
  })).default([]),

  updatedAt: z.date()
});

export type EmailTemplate = z.infer<typeof emailTemplateSchema>;
export type EmailCampaign = z.infer<typeof emailCampaignSchema>;
export type CampaignAnalytics = z.infer<typeof campaignAnalyticsSchema>;