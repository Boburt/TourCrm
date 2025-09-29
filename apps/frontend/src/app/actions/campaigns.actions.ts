"use server";

import { revalidatePath } from "next/cache";
import {
  mockEmailCampaigns,
  mockEmailTemplates,
  mockCampaignAnalytics,
  generateEmailCampaign,
  generateEmailTemplate,
  generateCampaignAnalytics
} from "@/lib/mock-data/email-campaigns";
import type { EmailCampaign, EmailTemplate, CampaignAnalytics } from "@/lib/schemas/email-campaign.schema";
import { CampaignStatus } from "@/lib/schemas/email-campaign.schema";

// Email Campaigns
export async function getCampaigns(options?: {
  status?: string;
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let campaigns = [...mockEmailCampaigns];

  if (options?.status) {
    campaigns = campaigns.filter(c => c.status === options.status);
  }

  if (options?.type) {
    campaigns = campaigns.filter(c => c.type === options.type);
  }

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    campaigns = campaigns.filter(c =>
      c.name.toLowerCase().includes(searchLower) ||
      c.subject.toLowerCase().includes(searchLower)
    );
  }

  // Sort by date
  campaigns.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: campaigns.slice(start, end),
    total: campaigns.length,
    page,
    limit,
    totalPages: Math.ceil(campaigns.length / limit)
  };
}

export async function getCampaignById(id: string) {
  await new Promise(resolve => setTimeout(resolve, 300));

  const campaign = mockEmailCampaigns.find(c => c.id === id);
  if (!campaign) {
    throw new Error("Campaign not found");
  }

  return campaign;
}

export async function createCampaign(data: Partial<EmailCampaign>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const newCampaign: EmailCampaign = {
    ...generateEmailCampaign(),
    ...data,
    id: `campaign-${Date.now()}`,
    status: CampaignStatus.DRAFT,
    createdAt: new Date(),
    updatedAt: new Date(),
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0
  };

  mockEmailCampaigns.unshift(newCampaign);
  revalidatePath("/dashboard/campaigns");

  return { success: true, data: newCampaign };
}

export async function updateCampaign(id: string, data: Partial<EmailCampaign>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const index = mockEmailCampaigns.findIndex(c => c.id === id);
  if (index === -1) {
    throw new Error("Campaign not found");
  }

  mockEmailCampaigns[index] = {
    ...mockEmailCampaigns[index],
    ...data,
    updatedAt: new Date()
  };

  revalidatePath("/dashboard/campaigns");
  return { success: true, data: mockEmailCampaigns[index] };
}

export async function deleteCampaign(id: string) {
  await new Promise(resolve => setTimeout(resolve, 500));

  const index = mockEmailCampaigns.findIndex(c => c.id === id);
  if (index === -1) {
    throw new Error("Campaign not found");
  }

  const deleted = mockEmailCampaigns.splice(index, 1)[0];
  revalidatePath("/dashboard/campaigns");

  return { success: true, data: deleted };
}

export async function sendCampaign(id: string) {
  await new Promise(resolve => setTimeout(resolve, 2000));

  const campaign = mockEmailCampaigns.find(c => c.id === id);
  if (!campaign) {
    throw new Error("Campaign not found");
  }

  if (campaign.status !== CampaignStatus.DRAFT && campaign.status !== CampaignStatus.SCHEDULED) {
    throw new Error("Campaign cannot be sent in current status");
  }

  // Simulate sending
  campaign.status = CampaignStatus.SENDING;
  campaign.sentAt = new Date();

  // Simulate completion after delay
  setTimeout(() => {
    campaign.status = CampaignStatus.SENT;
    campaign.sent = campaign.audienceCount;
    campaign.delivered = Math.floor(campaign.sent * 0.97);
    campaign.opened = Math.floor(campaign.delivered * 0.25);
    campaign.clicked = Math.floor(campaign.opened * 0.15);
    campaign.openRate = (campaign.opened / campaign.delivered) * 100;
    campaign.clickRate = (campaign.clicked / campaign.opened) * 100;
  }, 3000);

  revalidatePath("/dashboard/campaigns");
  return { success: true, message: "Campaign is being sent" };
}

export async function scheduleCampaign(id: string, scheduledAt: Date) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const campaign = mockEmailCampaigns.find(c => c.id === id);
  if (!campaign) {
    throw new Error("Campaign not found");
  }

  campaign.status = CampaignStatus.SCHEDULED;
  campaign.scheduledAt = scheduledAt;
  campaign.updatedAt = new Date();

  revalidatePath("/dashboard/campaigns");
  return { success: true, data: campaign };
}

// Email Templates
export async function getTemplates(options?: {
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let templates = [...mockEmailTemplates];

  if (options?.type) {
    templates = templates.filter(t => t.type === options.type);
  }

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    templates = templates.filter(t =>
      t.name.toLowerCase().includes(searchLower) ||
      t.subject.toLowerCase().includes(searchLower)
    );
  }

  // Sort by date
  templates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: templates.slice(start, end),
    total: templates.length,
    page,
    limit,
    totalPages: Math.ceil(templates.length / limit)
  };
}

export async function getTemplateById(id: string) {
  await new Promise(resolve => setTimeout(resolve, 300));

  const template = mockEmailTemplates.find(t => t.id === id);
  if (!template) {
    throw new Error("Template not found");
  }

  return template;
}

export async function createTemplate(data: Partial<EmailTemplate>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const newTemplate: EmailTemplate = {
    ...generateEmailTemplate(),
    ...data,
    id: `template-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  mockEmailTemplates.unshift(newTemplate);
  revalidatePath("/dashboard/campaigns/templates");

  return { success: true, data: newTemplate };
}

export async function updateTemplate(id: string, data: Partial<EmailTemplate>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const index = mockEmailTemplates.findIndex(t => t.id === id);
  if (index === -1) {
    throw new Error("Template not found");
  }

  mockEmailTemplates[index] = {
    ...mockEmailTemplates[index],
    ...data,
    updatedAt: new Date()
  };

  revalidatePath("/dashboard/campaigns/templates");
  return { success: true, data: mockEmailTemplates[index] };
}

export async function deleteTemplate(id: string) {
  await new Promise(resolve => setTimeout(resolve, 500));

  const index = mockEmailTemplates.findIndex(t => t.id === id);
  if (index === -1) {
    throw new Error("Template not found");
  }

  const deleted = mockEmailTemplates.splice(index, 1)[0];
  revalidatePath("/dashboard/campaigns/templates");

  return { success: true, data: deleted };
}

// Campaign Analytics
export async function getCampaignAnalytics(campaignId: string) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let analytics = mockCampaignAnalytics.find(a => a.campaignId === campaignId);

  if (!analytics) {
    // Generate analytics for this campaign
    analytics = generateCampaignAnalytics(campaignId);
    mockCampaignAnalytics.push(analytics);
  }

  return analytics;
}

export async function getCampaignStats() {
  await new Promise(resolve => setTimeout(resolve, 500));

  const totalCampaigns = mockEmailCampaigns.length;
  const sentCampaigns = mockEmailCampaigns.filter(c => c.status === CampaignStatus.SENT);
  const totalSent = sentCampaigns.reduce((acc, c) => acc + c.sent, 0);
  const totalOpened = sentCampaigns.reduce((acc, c) => acc + c.opened, 0);
  const totalClicked = sentCampaigns.reduce((acc, c) => acc + c.clicked, 0);

  const avgOpenRate = totalSent > 0 ? (totalOpened / totalSent) * 100 : 0;
  const avgClickRate = totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0;

  return {
    totalCampaigns,
    sentCampaigns: sentCampaigns.length,
    scheduledCampaigns: mockEmailCampaigns.filter(c => c.status === CampaignStatus.SCHEDULED).length,
    draftCampaigns: mockEmailCampaigns.filter(c => c.status === CampaignStatus.DRAFT).length,
    totalSent,
    totalOpened,
    totalClicked,
    avgOpenRate,
    avgClickRate
  };
}