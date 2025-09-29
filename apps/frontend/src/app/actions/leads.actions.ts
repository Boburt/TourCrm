"use server";

import { z } from "zod";
import {
  CreateLeadSchema,
  UpdateLeadSchema,
  type Lead,
  type LeadStatus,
  type LeadSource
} from "@/lib/schemas";
import {
  mockLeads,
  leadStats,
  getLeadById,
  getLeadsByStatus,
  getLeadsByAssignee,
  getRecentLeads,
  searchLeads
} from "@/lib/mock-data";

export async function getLeads(params?: {
  status?: LeadStatus;
  source?: LeadSource;
  assigneeId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}): Promise<{
  leads: Lead[];
  total: number;
  page: number;
  totalPages: number
}> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  let filteredLeads = [...mockLeads];

  if (params?.status) {
    filteredLeads = filteredLeads.filter(lead => lead.status === params.status);
  }

  if (params?.source) {
    filteredLeads = filteredLeads.filter(lead => lead.source === params.source);
  }

  if (params?.assigneeId) {
    filteredLeads = filteredLeads.filter(lead => lead.assignedToId === params.assigneeId);
  }

  if (params?.search) {
    const searchResults = searchLeads(params.search);
    const searchIds = new Set(searchResults.map(lead => lead.id));
    filteredLeads = filteredLeads.filter(lead => searchIds.has(lead.id));
  }

  const sortBy = params?.sortBy || "createdAt";
  const sortOrder = params?.sortOrder || "desc";

  filteredLeads.sort((a, b) => {
    const aValue = a[sortBy as keyof Lead];
    const bValue = b[sortBy as keyof Lead];

    if (aValue === undefined || bValue === undefined) return 0;

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedLeads = filteredLeads.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredLeads.length / limit);

  return {
    leads: paginatedLeads,
    total: filteredLeads.length,
    page,
    totalPages
  };
}

export async function getLead(id: string): Promise<Lead | null> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const lead = getLeadById(id);
  return lead || null;
}

export async function createLead(data: z.infer<typeof CreateLeadSchema>): Promise<Lead> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const validated = CreateLeadSchema.parse(data);

  const newLead: Lead = {
    id: `lead_${Date.now()}`,
    ...validated,
    assignedTo: validated.assignedToId ? {
      id: validated.assignedToId,
      name: "John Smith",
      email: "john.smith@tourcompany.com",
      avatar: undefined
    } : undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
    customFields: validated.customFields || {}
  };

  mockLeads.push(newLead);
  return newLead;
}

export async function updateLead(
  id: string,
  data: z.infer<typeof UpdateLeadSchema>
): Promise<Lead | null> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const validated = UpdateLeadSchema.parse(data);
  const leadIndex = mockLeads.findIndex(lead => lead.id === id);

  if (leadIndex === -1) {
    return null;
  }

  const updatedLead: Lead = {
    ...mockLeads[leadIndex],
    ...validated,
    updatedAt: new Date()
  };

  mockLeads[leadIndex] = updatedLead;
  return updatedLead;
}

export async function deleteLead(id: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const leadIndex = mockLeads.findIndex(lead => lead.id === id);

  if (leadIndex === -1) {
    return false;
  }

  mockLeads.splice(leadIndex, 1);
  return true;
}

export async function convertLeadToOpportunity(
  leadId: string,
  opportunityData: {
    name: string;
    amount: number;
    closeDate: Date;
    stage?: string;
  }
): Promise<{ success: boolean; opportunityId?: string; error?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const lead = getLeadById(leadId);

  if (!lead) {
    return { success: false, error: "Lead not found" };
  }

  if (lead.status === "converted") {
    return { success: false, error: "Lead already converted" };
  }

  const leadIndex = mockLeads.findIndex(l => l.id === leadId);
  mockLeads[leadIndex] = {
    ...lead,
    status: "converted",
    convertedToOpportunityId: `opp_${Date.now()}`,
    updatedAt: new Date()
  };

  return {
    success: true,
    opportunityId: mockLeads[leadIndex].convertedToOpportunityId
  };
}

export async function getLeadStatistics(): Promise<typeof leadStats> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return leadStats;
}

export async function getRecentLeadActivities(limit: number = 10): Promise<Array<{
  id: string;
  leadId: string;
  leadName: string;
  type: string;
  description: string;
  date: Date;
}>> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const recentLeads = getRecentLeads(limit);

  return recentLeads.map(lead => ({
    id: `activity_${lead.id}_${Date.now()}`,
    leadId: lead.id,
    leadName: `${lead.firstName} ${lead.lastName}`,
    type: lead.lastContactedAt ? "contact" : "created",
    description: lead.lastContactedAt
      ? `Lead was contacted`
      : `New lead created from ${lead.source}`,
    date: lead.lastContactedAt || lead.createdAt
  }));
}

export async function bulkUpdateLeadStatus(
  leadIds: string[],
  newStatus: LeadStatus
): Promise<{ success: boolean; updated: number }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  let updated = 0;

  for (const leadId of leadIds) {
    const leadIndex = mockLeads.findIndex(lead => lead.id === leadId);
    if (leadIndex !== -1) {
      mockLeads[leadIndex] = {
        ...mockLeads[leadIndex],
        status: newStatus,
        updatedAt: new Date()
      };
      updated++;
    }
  }

  return { success: true, updated };
}

export async function assignLeadsToUser(
  leadIds: string[],
  userId: string
): Promise<{ success: boolean; assigned: number }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  let assigned = 0;

  for (const leadId of leadIds) {
    const leadIndex = mockLeads.findIndex(lead => lead.id === leadId);
    if (leadIndex !== -1) {
      mockLeads[leadIndex] = {
        ...mockLeads[leadIndex],
        assignedToId: userId,
        assignedTo: {
          id: userId,
          name: "John Smith",
          email: "john.smith@tourcompany.com",
          avatar: undefined
        },
        updatedAt: new Date()
      };
      assigned++;
    }
  }

  return { success: true, assigned };
}