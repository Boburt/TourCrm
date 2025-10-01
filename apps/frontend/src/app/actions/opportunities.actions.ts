"use server";

import { z } from "zod";
import {
  CreateOpportunitySchema,
  UpdateOpportunitySchema,
  type Opportunity,
  type OpportunityStage
} from "@/lib/schemas";
import {
  mockOpportunities,
  opportunityStats,
  getOpportunityById,
  getOpportunitiesByStage,
  getOpportunitiesByAssignee,
  getRecentOpportunities,
  searchOpportunities,
  calculateForecast
} from "@/lib/mock-data";

export async function getOpportunities(params?: {
  stage?: OpportunityStage;
  assigneeId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}): Promise<{
  opportunities: Opportunity[];
  total: number;
  page: number;
  totalPages: number
}> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  let filteredOpportunities = [...mockOpportunities];

  if (params?.stage) {
    filteredOpportunities = filteredOpportunities.filter(opp => opp.stage === params.stage);
  }

  if (params?.assigneeId) {
    filteredOpportunities = filteredOpportunities.filter(opp => opp.assignedToId === params.assigneeId);
  }

  if (params?.search) {
    const searchResults = searchOpportunities(params.search);
    const searchIds = new Set(searchResults.map(opp => opp.id));
    filteredOpportunities = filteredOpportunities.filter(opp => searchIds.has(opp.id));
  }

  const sortBy = params?.sortBy || "createdAt";
  const sortOrder = params?.sortOrder || "desc";

  filteredOpportunities.sort((a, b) => {
    const aValue = a[sortBy as keyof Opportunity];
    const bValue = b[sortBy as keyof Opportunity];

    if (aValue === undefined || bValue === undefined) return 0;

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedOpportunities = filteredOpportunities.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredOpportunities.length / limit);

  return {
    opportunities: paginatedOpportunities,
    total: filteredOpportunities.length,
    page,
    totalPages
  };
}

export async function getOpportunity(id: string): Promise<Opportunity | null> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const opportunity = getOpportunityById(id);
  return opportunity || null;
}

export async function createOpportunity(data: z.infer<typeof CreateOpportunitySchema>): Promise<Opportunity> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const validated = CreateOpportunitySchema.parse(data);

  const newOpportunity: Opportunity = {
    id: `opp_${Date.now()}`,
    ...validated,
    expectedRevenue: (validated.amount * validated.probability) / 100,
    assignedTo: {
      id: validated.assignedToId,
      name: "John Smith",
      email: "john.smith@tourcompany.com",
      avatar: undefined
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    activities: [],
    products: validated.products || [],
    competitors: validated.competitors || [],
    tags: validated.tags || [],
    customFields: validated.customFields || {}
  };

  mockOpportunities.push(newOpportunity);
  return newOpportunity;
}

export async function updateOpportunity(
  id: string,
  data: z.infer<typeof UpdateOpportunitySchema>
): Promise<Opportunity | null> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const validated = UpdateOpportunitySchema.parse(data);
  const opportunityIndex = mockOpportunities.findIndex(opp => opp.id === id);

  if (opportunityIndex === -1) {
    return null;
  }

  const currentOpp = mockOpportunities[opportunityIndex];
  const amount = validated.amount ?? currentOpp.amount;
  const probability = validated.probability ?? currentOpp.probability;

  const updatedOpportunity: Opportunity = {
    ...currentOpp,
    ...validated,
    expectedRevenue: (amount * probability) / 100,
    updatedAt: new Date(),
    closedAt: validated.stage === "closed_won" || validated.stage === "closed_lost"
      ? new Date()
      : currentOpp.closedAt
  };

  mockOpportunities[opportunityIndex] = updatedOpportunity;
  return updatedOpportunity;
}

export async function deleteOpportunity(id: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const opportunityIndex = mockOpportunities.findIndex(opp => opp.id === id);

  if (opportunityIndex === -1) {
    return false;
  }

  mockOpportunities.splice(opportunityIndex, 1);
  return true;
}

export async function moveOpportunityStage(
  id: string,
  newStage: OpportunityStage
): Promise<Opportunity | null> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const opportunityIndex = mockOpportunities.findIndex(opp => opp.id === id);

  if (opportunityIndex === -1) {
    return null;
  }

  const currentOpp = mockOpportunities[opportunityIndex];
  const stageConfig = await import("@/lib/schemas/opportunity.schema").then(m => m.stageConfig);
  const probability = stageConfig[newStage].probability;

  const updatedOpportunity: Opportunity = {
    ...currentOpp,
    stage: newStage,
    probability,
    expectedRevenue: (currentOpp.amount * probability) / 100,
    updatedAt: new Date(),
    closedAt: newStage === "closed_won" || newStage === "closed_lost"
      ? new Date()
      : currentOpp.closedAt
  };

  mockOpportunities[opportunityIndex] = updatedOpportunity;
  return updatedOpportunity;
}

export async function getOpportunityStatistics(): Promise<typeof opportunityStats> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return opportunityStats;
}

export async function getSalesForecast(
  period: "monthly" | "quarterly" | "yearly" = "quarterly"
): Promise<ReturnType<typeof calculateForecast>> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return calculateForecast(period);
}

export async function getOpportunityActivities(
  opportunityId: string
): Promise<Opportunity["activities"]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const opportunity = getOpportunityById(opportunityId);
  return opportunity?.activities || [];
}

export async function addOpportunityActivity(
  opportunityId: string,
  activity: {
    type: "call" | "email" | "meeting" | "task" | "note";
    subject: string;
    description?: string;
    completed?: boolean;
  }
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const opportunityIndex = mockOpportunities.findIndex(opp => opp.id === opportunityId);

  if (opportunityIndex === -1) {
    return false;
  }

  const newActivity = {
    id: `activity_${Date.now()}`,
    ...activity,
    date: new Date(),
    completed: activity.completed ?? false
  };

  mockOpportunities[opportunityIndex].activities.push(newActivity);
  mockOpportunities[opportunityIndex].updatedAt = new Date();

  return true;
}

export async function getOpportunitiesByCloseDate(
  startDate: Date,
  endDate: Date
): Promise<Opportunity[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return mockOpportunities.filter(opp =>
    opp.closeDate >= startDate &&
    opp.closeDate <= endDate &&
    !["closed_won", "closed_lost"].includes(opp.stage)
  );
}

export async function getWonOpportunities(params?: {
  startDate?: Date;
  endDate?: Date;
  assigneeId?: string;
}): Promise<Opportunity[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  let wonOpportunities = mockOpportunities.filter(opp => opp.stage === "closed_won");

  if (params?.startDate && params?.endDate) {
    const startDate = params.startDate;
    const endDate = params.endDate;
    wonOpportunities = wonOpportunities.filter(opp =>
      opp.closedAt &&
      opp.closedAt >= startDate &&
      opp.closedAt <= endDate
    );
  }

  if (params?.assigneeId) {
    wonOpportunities = wonOpportunities.filter(opp => opp.assignedToId === params.assigneeId);
  }

  return wonOpportunities;
}

export async function getUpcomingCloseDates(limit: number = 10): Promise<Opportunity[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const now = new Date();
  return mockOpportunities
    .filter(opp => !["closed_won", "closed_lost"].includes(opp.stage) && opp.closeDate > now)
    .sort((a, b) => a.closeDate.getTime() - b.closeDate.getTime())
    .slice(0, limit);
}

export async function bulkUpdateOpportunityStage(
  opportunityIds: string[],
  newStage: OpportunityStage
): Promise<{ success: boolean; updated: number }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  let updated = 0;
  const stageConfig = await import("@/lib/schemas/opportunity.schema").then(m => m.stageConfig);
  const probability = stageConfig[newStage].probability;

  for (const oppId of opportunityIds) {
    const oppIndex = mockOpportunities.findIndex(opp => opp.id === oppId);
    if (oppIndex !== -1) {
      const currentOpp = mockOpportunities[oppIndex];
      mockOpportunities[oppIndex] = {
        ...currentOpp,
        stage: newStage,
        probability,
        expectedRevenue: (currentOpp.amount * probability) / 100,
        updatedAt: new Date(),
        closedAt: newStage === "closed_won" || newStage === "closed_lost"
          ? new Date()
          : currentOpp.closedAt
      };
      updated++;
    }
  }

  return { success: true, updated };
}