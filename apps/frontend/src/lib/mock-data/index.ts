export * from "./users";
export * from "./clients";
export * from "./hotels";
export * from "./guides";
export * from "./representatives";
export * from "./tours";
export * from "./bookings";
export * from "./expenses";
export * from "./attractions";
export * from "./packages";
export * from "./flights";
export * from "./employees";
export * from "./payrolls";
export * from "./email-campaigns";
export * from "./loyalty";
export * from "./leads";
export * from "./opportunities";

import { mockUsers } from "./users";
import { mockClients } from "./clients";
import { mockHotels, mockRooms } from "./hotels";
import { mockGuides } from "./guides";
import { mockRepresentatives, mockInspections } from "./representatives";
import { mockTours } from "./tours";
import { mockBookings } from "./bookings";
import { mockExpenses } from "./expenses";
import { mockAttractions } from "./attractions";
import { mockPackages } from "./packages";
import { mockFlights } from "./flights";
import { allMockEmployees } from "./employees";
import { mockPayrolls, mockBalanceSheet } from "./payrolls";
import { mockEmailTemplates, mockEmailCampaigns, mockCampaignAnalytics } from "./email-campaigns";
import { mockLoyaltyPrograms, mockPointsTransactions, mockLoyaltyRewards, mockRewardRedemptions, tierBenefits } from "./loyalty";
import { mockLeads, leadStats } from "./leads";
import { mockOpportunities, opportunityStats } from "./opportunities";

export const mockData = {
  users: mockUsers,
  clients: mockClients,
  hotels: mockHotels,
  rooms: mockRooms,
  guides: mockGuides,
  representatives: mockRepresentatives,
  inspections: mockInspections,
  tours: mockTours,
  bookings: mockBookings,
  expenses: mockExpenses,
  attractions: mockAttractions,
  packages: mockPackages,
  flights: mockFlights,
  employees: allMockEmployees,
  payrolls: mockPayrolls,
  balanceSheet: mockBalanceSheet,
  emailTemplates: mockEmailTemplates,
  emailCampaigns: mockEmailCampaigns,
  campaignAnalytics: mockCampaignAnalytics,
  loyaltyPrograms: mockLoyaltyPrograms,
  pointsTransactions: mockPointsTransactions,
  loyaltyRewards: mockLoyaltyRewards,
  rewardRedemptions: mockRewardRedemptions,
  tierBenefits: tierBenefits,
  leads: mockLeads,
  leadStats: leadStats,
  opportunities: mockOpportunities,
  opportunityStats: opportunityStats,
};

export default mockData;
