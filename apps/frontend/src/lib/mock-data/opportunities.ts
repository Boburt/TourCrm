import { faker } from "@faker-js/faker";
import type { Opportunity, OpportunityStage } from "@/lib/schemas";
import { stageConfig } from "@/lib/schemas/opportunity.schema";
import { mockLeads } from "./leads";
import { mockClients } from "./clients";

const opportunityStages: OpportunityStage[] = [
  "prospecting",
  "qualification",
  "needs_analysis",
  "value_proposition",
  "proposal",
  "negotiation",
  "closed_won",
  "closed_lost"
];

const tourPackageTypes = [
  "European Grand Tour",
  "Asian Discovery",
  "African Safari Adventure",
  "Caribbean Island Hopping",
  "Mediterranean Cruise",
  "South American Explorer",
  "Northern Lights Experience",
  "Desert Safari Package",
  "Himalayan Trek",
  "Beach Resort All-Inclusive",
  "City Break Weekend",
  "Honeymoon Special",
  "Family Adventure Package",
  "Luxury Wine Tour",
  "Cultural Heritage Tour"
];

const competitors = [
  "Global Tours Inc",
  "Adventure World",
  "Luxury Escapes",
  "Budget Travel Co",
  "Explorer Tours",
  "Paradise Vacations",
  "Dream Destinations",
  "Elite Travel Group"
];

const employees = [
  { id: "usr_001", name: "John Smith", email: "john.smith@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_002", name: "Sarah Johnson", email: "sarah.johnson@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_003", name: "Michael Brown", email: "michael.brown@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_004", name: "Emma Wilson", email: "emma.wilson@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_005", name: "David Martinez", email: "david.martinez@tourcompany.com", avatar: faker.image.avatar() }
];

const activityTypes = ["call", "email", "meeting", "task", "note"] as const;

function generateActivities(count: number) {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(activityTypes),
    subject: faker.lorem.sentence(),
    description: faker.helpers.maybe(() => faker.lorem.paragraph(), { probability: 0.7 }),
    date: faker.date.recent({ days: 30 }),
    completed: faker.datatype.boolean()
  }));
}

function generateProducts() {
  const packageCount = faker.number.int({ min: 1, max: 3 });
  return Array.from({ length: packageCount }, () => ({
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement(tourPackageTypes),
    quantity: faker.number.int({ min: 1, max: 10 }),
    price: faker.number.int({ min: 500, max: 10000 })
  }));
}

function generateOpportunity(index: number): Opportunity {
  const stage = faker.helpers.arrayElement(opportunityStages);
  const probability = stageConfig[stage].probability;
  const amount = faker.number.int({ min: 1000, max: 100000 });
  const expectedRevenue = (amount * probability) / 100;
  const createdDate = faker.date.past({ years: 1 });
  const closeDate = faker.date.future({ years: 1 });
  const assignedTo = faker.helpers.arrayElement(employees);

  const isFromLead = faker.datatype.boolean({ probability: 0.6 });
  const hasClient = faker.datatype.boolean({ probability: 0.4 });
  const convertedLead = isFromLead ? faker.helpers.arrayElement(mockLeads.filter(l => l.status === "converted")) : undefined;
  const client = hasClient ? faker.helpers.arrayElement(mockClients) : undefined;

  const isClosed = stage === "closed_won" || stage === "closed_lost";
  const closedAt = isClosed ? faker.date.between({ from: createdDate, to: new Date() }) : undefined;

  return {
    id: faker.string.uuid(),
    name: faker.company.catchPhrase() + " - " + faker.helpers.arrayElement(tourPackageTypes),
    description: faker.helpers.maybe(() => faker.lorem.paragraph(), { probability: 0.8 }),
    stage,
    probability,
    amount,
    expectedRevenue,
    closeDate,
    leadId: convertedLead?.id,
    lead: convertedLead ? {
      id: convertedLead.id,
      firstName: convertedLead.firstName,
      lastName: convertedLead.lastName,
      email: convertedLead.email,
      company: convertedLead.company
    } : undefined,
    clientId: client?.id,
    client: client ? {
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone
    } : undefined,
    assignedToId: assignedTo.id,
    assignedTo,
    notes: faker.helpers.maybe(() => faker.lorem.paragraphs(2), { probability: 0.6 }),
    competitors: faker.helpers.arrayElements(competitors, { min: 0, max: 3 }),
    products: generateProducts(),
    activities: generateActivities(faker.number.int({ min: 1, max: 10 })),
    createdAt: createdDate,
    updatedAt: faker.date.between({ from: createdDate, to: new Date() }),
    closedAt,
    lostReason: stage === "closed_lost"
      ? faker.helpers.arrayElement([
        "Price too high",
        "Competitor won",
        "Project cancelled",
        "No budget",
        "Bad timing",
        "Requirements changed"
      ])
      : undefined,
    wonDetails: stage === "closed_won"
      ? faker.lorem.sentence()
      : undefined,
    tags: faker.helpers.arrayElements([
      "High Priority", "Strategic", "Upsell", "Renewal", "New Business",
      "Partner Deal", "Enterprise", "SMB", "Quick Win", "Long Term"
    ], { min: 0, max: 3 }),
    customFields: {
      leadSource: faker.helpers.arrayElement(["Marketing", "Sales", "Partner", "Referral", "Direct"]),
      industry: faker.helpers.arrayElement(["Corporate", "Individual", "Educational", "Government", "Non-Profit"]),
      dealSize: faker.helpers.arrayElement(["Small", "Medium", "Large", "Enterprise"])
    }
  };
}

export const mockOpportunities: Opportunity[] = Array.from({ length: 100 }, (_, i) => generateOpportunity(i));

export const opportunityStats = {
  total: mockOpportunities.length,
  byStage: opportunityStages.reduce((acc, stage) => {
    const opportunities = mockOpportunities.filter(opp => opp.stage === stage);
    acc[stage] = {
      count: opportunities.length,
      value: opportunities.reduce((sum, opp) => sum + opp.amount, 0)
    };
    return acc;
  }, {} as Record<OpportunityStage, { count: number; value: number }>),
  totalPipelineValue: mockOpportunities
    .filter(opp => !["closed_won", "closed_lost"].includes(opp.stage))
    .reduce((sum, opp) => sum + opp.amount, 0),
  expectedRevenue: mockOpportunities
    .filter(opp => !["closed_won", "closed_lost"].includes(opp.stage))
    .reduce((sum, opp) => sum + opp.expectedRevenue, 0),
  closedWonValue: mockOpportunities
    .filter(opp => opp.stage === "closed_won")
    .reduce((sum, opp) => sum + opp.amount, 0),
  closedLostValue: mockOpportunities
    .filter(opp => opp.stage === "closed_lost")
    .reduce((sum, opp) => sum + opp.amount, 0),
  winRate: (mockOpportunities.filter(opp => opp.stage === "closed_won").length /
    mockOpportunities.filter(opp => ["closed_won", "closed_lost"].includes(opp.stage)).length) * 100,
  averageDealSize: mockOpportunities.reduce((sum, opp) => sum + opp.amount, 0) / mockOpportunities.length,
  topCompetitors: competitors.map(competitor => ({
    name: competitor,
    count: mockOpportunities.filter(opp => opp.competitors.includes(competitor)).length
  })).sort((a, b) => b.count - a.count).slice(0, 5)
};

export function getOpportunityById(id: string): Opportunity | undefined {
  return mockOpportunities.find(opp => opp.id === id);
}

export function getOpportunitiesByStage(stage: OpportunityStage): Opportunity[] {
  return mockOpportunities.filter(opp => opp.stage === stage);
}

export function getOpportunitiesByAssignee(assigneeId: string): Opportunity[] {
  return mockOpportunities.filter(opp => opp.assignedToId === assigneeId);
}

export function getRecentOpportunities(limit: number = 10): Opportunity[] {
  return [...mockOpportunities]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export function getUpcomingCloseDates(limit: number = 10): Opportunity[] {
  const now = new Date();
  return mockOpportunities
    .filter(opp => !["closed_won", "closed_lost"].includes(opp.stage) && opp.closeDate > now)
    .sort((a, b) => a.closeDate.getTime() - b.closeDate.getTime())
    .slice(0, limit);
}

export function searchOpportunities(query: string): Opportunity[] {
  const searchTerm = query.toLowerCase();
  return mockOpportunities.filter(opp =>
    opp.name.toLowerCase().includes(searchTerm) ||
    (opp.description && opp.description.toLowerCase().includes(searchTerm)) ||
    opp.products.some(product => product.name.toLowerCase().includes(searchTerm)) ||
    opp.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  );
}

export function calculateForecast(period: "monthly" | "quarterly" | "yearly" = "quarterly") {
  const now = new Date();
  const periods = [];

  const getPeriodEnd = (date: Date, period: string) => {
    const end = new Date(date);
    if (period === "monthly") {
      end.setMonth(end.getMonth() + 1);
    } else if (period === "quarterly") {
      end.setMonth(end.getMonth() + 3);
    } else {
      end.setFullYear(end.getFullYear() + 1);
    }
    return end;
  };

  for (let i = 0; i < 4; i++) {
    const periodStart = new Date(now);
    if (period === "monthly") {
      periodStart.setMonth(periodStart.getMonth() + i);
    } else if (period === "quarterly") {
      periodStart.setMonth(periodStart.getMonth() + (i * 3));
    } else {
      periodStart.setFullYear(periodStart.getFullYear() + i);
    }

    const periodEnd = getPeriodEnd(periodStart, period);

    const opportunitiesInPeriod = mockOpportunities.filter(opp =>
      !["closed_won", "closed_lost"].includes(opp.stage) &&
      opp.closeDate >= periodStart &&
      opp.closeDate < periodEnd
    );

    periods.push({
      period: periodStart.toLocaleDateString("en-US", {
        month: period === "yearly" ? undefined : "short",
        year: "numeric",
        quarter: period === "quarterly" ? undefined : undefined
      }),
      committed: opportunitiesInPeriod
        .filter(opp => opp.probability >= 75)
        .reduce((sum, opp) => sum + opp.expectedRevenue, 0),
      bestCase: opportunitiesInPeriod
        .filter(opp => opp.probability >= 50)
        .reduce((sum, opp) => sum + opp.amount, 0),
      pipeline: opportunitiesInPeriod
        .reduce((sum, opp) => sum + opp.expectedRevenue, 0),
      count: opportunitiesInPeriod.length
    });
  }

  return periods;
}