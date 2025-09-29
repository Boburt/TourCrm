import { faker } from "@faker-js/faker";
import type { Lead, LeadSource, LeadStatus } from "@/lib/schemas";

const leadStatuses: LeadStatus[] = ["new", "contacted", "qualified", "unqualified", "converted", "lost"];
const leadSources: LeadSource[] = ["website", "social_media", "email", "phone", "referral", "event", "advertisement", "other"];

const travelInterests = [
  "Adventure Tourism",
  "Beach Holidays",
  "City Tours",
  "Cultural Tourism",
  "Eco Tourism",
  "Family Vacations",
  "Luxury Travel",
  "Budget Travel",
  "Business Travel",
  "Solo Travel",
  "Group Tours",
  "Honeymoon Packages",
  "Safari Tours",
  "Cruise Holidays",
  "Mountain Trekking",
  "Historical Sites",
  "Food Tours",
  "Wellness Retreats",
  "Sports Tourism",
  "Religious Tourism"
];

const tags = [
  "VIP", "Hot Lead", "Cold Lead", "Follow-up Required", "Decision Maker",
  "Budget Conscious", "Luxury Seeker", "Repeat Customer", "Referral",
  "High Value", "Low Priority", "Urgent", "Negotiating", "Price Sensitive"
];

const employees = [
  { id: "usr_001", name: "John Smith", email: "john.smith@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_002", name: "Sarah Johnson", email: "sarah.johnson@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_003", name: "Michael Brown", email: "michael.brown@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_004", name: "Emma Wilson", email: "emma.wilson@tourcompany.com", avatar: faker.image.avatar() },
  { id: "usr_005", name: "David Martinez", email: "david.martinez@tourcompany.com", avatar: faker.image.avatar() }
];

function generateLead(index: number): Lead {
  const createdDate = faker.date.past({ years: 1 });
  const status = faker.helpers.arrayElement(leadStatuses);
  const assignedTo = faker.helpers.arrayElement(employees);
  const hasBeenContacted = ["contacted", "qualified", "unqualified", "converted", "lost"].includes(status);

  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    phone: faker.helpers.maybe(() => faker.phone.number(), { probability: 0.8 }),
    company: faker.helpers.maybe(() => faker.company.name(), { probability: 0.6 }),
    source: faker.helpers.arrayElement(leadSources),
    status,
    notes: faker.helpers.maybe(() => faker.lorem.paragraph(), { probability: 0.7 }),
    assignedToId: assignedTo.id,
    assignedTo,
    interests: faker.helpers.arrayElements(travelInterests, { min: 1, max: 5 }),
    budget: faker.helpers.maybe(() => faker.number.int({ min: 500, max: 50000 }), { probability: 0.6 }),
    expectedCloseDate: status === "qualified" || status === "converted"
      ? faker.date.future({ years: 1 })
      : undefined,
    createdAt: createdDate,
    updatedAt: faker.date.between({ from: createdDate, to: new Date() }),
    lastContactedAt: hasBeenContacted
      ? faker.date.between({ from: createdDate, to: new Date() })
      : undefined,
    convertedToOpportunityId: status === "converted" ? faker.string.uuid() : undefined,
    tags: faker.helpers.arrayElements(tags, { min: 0, max: 3 }),
    customFields: {
      preferredContactMethod: faker.helpers.arrayElement(["email", "phone", "whatsapp", "in-person"]),
      leadScore: faker.number.int({ min: 0, max: 100 }),
      marketingConsent: faker.datatype.boolean()
    }
  };
}

export const mockLeads: Lead[] = Array.from({ length: 150 }, (_, i) => generateLead(i));

export const leadStats = {
  total: mockLeads.length,
  byStatus: leadStatuses.reduce((acc, status) => {
    acc[status] = mockLeads.filter(lead => lead.status === status).length;
    return acc;
  }, {} as Record<LeadStatus, number>),
  bySource: leadSources.reduce((acc, source) => {
    acc[source] = mockLeads.filter(lead => lead.source === source).length;
    return acc;
  }, {} as Record<LeadSource, number>),
  conversionRate: (mockLeads.filter(lead => lead.status === "converted").length / mockLeads.length) * 100,
  averageBudget: mockLeads
    .filter(lead => lead.budget)
    .reduce((sum, lead) => sum + (lead.budget || 0), 0) / mockLeads.filter(lead => lead.budget).length,
  topInterests: travelInterests
    .map(interest => ({
      interest,
      count: mockLeads.filter(lead => lead.interests.includes(interest)).length
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
};

export function getLeadById(id: string): Lead | undefined {
  return mockLeads.find(lead => lead.id === id);
}

export function getLeadsByStatus(status: LeadStatus): Lead[] {
  return mockLeads.filter(lead => lead.status === status);
}

export function getLeadsByAssignee(assigneeId: string): Lead[] {
  return mockLeads.filter(lead => lead.assignedToId === assigneeId);
}

export function getRecentLeads(limit: number = 10): Lead[] {
  return [...mockLeads]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export function searchLeads(query: string): Lead[] {
  const searchTerm = query.toLowerCase();
  return mockLeads.filter(lead =>
    lead.firstName.toLowerCase().includes(searchTerm) ||
    lead.lastName.toLowerCase().includes(searchTerm) ||
    lead.email.toLowerCase().includes(searchTerm) ||
    (lead.company && lead.company.toLowerCase().includes(searchTerm)) ||
    lead.interests.some(interest => interest.toLowerCase().includes(searchTerm)) ||
    lead.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  );
}