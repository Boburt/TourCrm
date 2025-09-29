"use server";

import { revalidatePath } from "next/cache";
import {
  mockLoyaltyPrograms,
  mockPointsTransactions,
  mockLoyaltyRewards,
  mockRewardRedemptions,
  tierBenefits,
  generateLoyaltyProgram,
  generatePointsTransaction,
  generateLoyaltyReward,
  generateRewardRedemption
} from "@/lib/mock-data/loyalty";
import type {
  LoyaltyProgram,
  PointsTransaction,
  LoyaltyReward,
  RewardRedemption
} from "@/lib/schemas/loyalty.schema";
import { PointsTransactionType } from "@/lib/schemas/loyalty.schema";

// Loyalty Programs
export async function getLoyaltyPrograms(options?: {
  tier?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let programs = [...mockLoyaltyPrograms];

  if (options?.tier) {
    programs = programs.filter(p => p.tier === options.tier);
  }

  if (options?.isActive !== undefined) {
    programs = programs.filter(p => p.isActive === options.isActive);
  }

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    programs = programs.filter(p =>
      p.clientId.toLowerCase().includes(searchLower)
    );
  }

  // Sort by lifetime points
  programs.sort((a, b) => b.lifetimePoints - a.lifetimePoints);

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: programs.slice(start, end),
    total: programs.length,
    page,
    limit,
    totalPages: Math.ceil(programs.length / limit)
  };
}

export async function getLoyaltyProgramByClientId(clientId: string) {
  await new Promise(resolve => setTimeout(resolve, 300));

  const program = mockLoyaltyPrograms.find(p => p.clientId === clientId);
  if (!program) {
    // Create new program for this client
    const newProgram = generateLoyaltyProgram(clientId);
    mockLoyaltyPrograms.push(newProgram);
    return newProgram;
  }

  return program;
}

export async function updateLoyaltyProgram(id: string, data: Partial<LoyaltyProgram>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const index = mockLoyaltyPrograms.findIndex(p => p.id === id);
  if (index === -1) {
    throw new Error("Loyalty program not found");
  }

  mockLoyaltyPrograms[index] = {
    ...mockLoyaltyPrograms[index],
    ...data,
    updatedAt: new Date()
  };

  revalidatePath("/dashboard/loyalty");
  return { success: true, data: mockLoyaltyPrograms[index] };
}

// Points Transactions
export async function getPointsTransactions(loyaltyProgramId: string, options?: {
  type?: string;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let transactions = mockPointsTransactions.filter(t => t.loyaltyProgramId === loyaltyProgramId);

  if (options?.type) {
    transactions = transactions.filter(t => t.type === options.type);
  }

  // Sort by date
  transactions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: transactions.slice(start, end),
    total: transactions.length,
    page,
    limit,
    totalPages: Math.ceil(transactions.length / limit)
  };
}

export async function addPoints(
  loyaltyProgramId: string,
  clientId: string,
  points: number,
  description: string,
  type: keyof typeof PointsTransactionType = "EARNED"
) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const program = mockLoyaltyPrograms.find(p => p.id === loyaltyProgramId);
  if (!program) {
    throw new Error("Loyalty program not found");
  }

  // Update program points
  program.points += points;
  program.lifetimePoints += points > 0 ? points : 0;
  program.lastActivityDate = new Date();
  program.updatedAt = new Date();

  // Check for tier upgrade
  const currentTierIndex = tierBenefits.findIndex(t => t.tier === program.tier);
  const nextTier = tierBenefits[currentTierIndex + 1];
  if (nextTier && program.lifetimePoints >= nextTier.pointsRequired) {
    program.tier = nextTier.tier;
    program.tierStartDate = new Date();
    program.tierEndDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1));
    program.discountPercentage = nextTier.discountPercentage;
  }

  // Create transaction
  const transaction: PointsTransaction = {
    id: `transaction-${Date.now()}`,
    loyaltyProgramId,
    clientId,
    type: PointsTransactionType[type],
    points,
    balance: program.points,
    description,
    createdAt: new Date()
  };

  mockPointsTransactions.unshift(transaction);

  revalidatePath("/dashboard/loyalty");
  return { success: true, data: transaction, program };
}

export async function redeemPoints(
  loyaltyProgramId: string,
  clientId: string,
  points: number,
  description: string
) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const program = mockLoyaltyPrograms.find(p => p.id === loyaltyProgramId);
  if (!program) {
    throw new Error("Loyalty program not found");
  }

  if (program.points < points) {
    throw new Error("Insufficient points");
  }

  return addPoints(loyaltyProgramId, clientId, -points, description, "REDEEMED");
}

// Loyalty Rewards
export async function getLoyaltyRewards(options?: {
  type?: string;
  tierRequired?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let rewards = [...mockLoyaltyRewards];

  if (options?.type) {
    rewards = rewards.filter(r => r.type === options.type);
  }

  if (options?.tierRequired) {
    rewards = rewards.filter(r => r.tierRequired === options.tierRequired);
  }

  if (options?.isActive !== undefined) {
    rewards = rewards.filter(r => r.isActive === options.isActive);
  }

  // Filter valid rewards
  const now = new Date();
  rewards = rewards.filter(r => r.validFrom <= now && r.validTo >= now);

  // Sort by points cost
  rewards.sort((a, b) => a.pointsCost - b.pointsCost);

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 12;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: rewards.slice(start, end),
    total: rewards.length,
    page,
    limit,
    totalPages: Math.ceil(rewards.length / limit)
  };
}

export async function getRewardById(id: string) {
  await new Promise(resolve => setTimeout(resolve, 300));

  const reward = mockLoyaltyRewards.find(r => r.id === id);
  if (!reward) {
    throw new Error("Reward not found");
  }

  return reward;
}

export async function createReward(data: Partial<LoyaltyReward>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const newReward: LoyaltyReward = {
    ...generateLoyaltyReward(),
    ...data,
    id: `reward-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  mockLoyaltyRewards.unshift(newReward);
  revalidatePath("/dashboard/loyalty/rewards");

  return { success: true, data: newReward };
}

export async function updateReward(id: string, data: Partial<LoyaltyReward>) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const index = mockLoyaltyRewards.findIndex(r => r.id === id);
  if (index === -1) {
    throw new Error("Reward not found");
  }

  mockLoyaltyRewards[index] = {
    ...mockLoyaltyRewards[index],
    ...data,
    updatedAt: new Date()
  };

  revalidatePath("/dashboard/loyalty/rewards");
  return { success: true, data: mockLoyaltyRewards[index] };
}

export async function deleteReward(id: string) {
  await new Promise(resolve => setTimeout(resolve, 500));

  const index = mockLoyaltyRewards.findIndex(r => r.id === id);
  if (index === -1) {
    throw new Error("Reward not found");
  }

  const deleted = mockLoyaltyRewards.splice(index, 1)[0];
  revalidatePath("/dashboard/loyalty/rewards");

  return { success: true, data: deleted };
}

// Reward Redemptions
export async function redeemReward(
  loyaltyProgramId: string,
  clientId: string,
  rewardId: string
) {
  await new Promise(resolve => setTimeout(resolve, 1500));

  const program = mockLoyaltyPrograms.find(p => p.id === loyaltyProgramId);
  if (!program) {
    throw new Error("Loyalty program not found");
  }

  const reward = mockLoyaltyRewards.find(r => r.id === rewardId);
  if (!reward) {
    throw new Error("Reward not found");
  }

  if (program.points < reward.pointsCost) {
    throw new Error("Insufficient points");
  }

  // Check tier requirement
  if (reward.tierRequired) {
    const programTierIndex = tierBenefits.findIndex(t => t.tier === program.tier);
    const requiredTierIndex = tierBenefits.findIndex(t => t.tier === reward.tierRequired);
    if (programTierIndex < requiredTierIndex) {
      throw new Error(`This reward requires ${reward.tierRequired} tier`);
    }
  }

  // Deduct points
  await redeemPoints(
    loyaltyProgramId,
    clientId,
    reward.pointsCost,
    `Redeemed: ${reward.name}`
  );

  // Create redemption
  const redemption = generateRewardRedemption(loyaltyProgramId, clientId, rewardId);
  redemption.status = 'confirmed';
  mockRewardRedemptions.unshift(redemption);

  revalidatePath("/dashboard/loyalty");
  return { success: true, data: redemption };
}

export async function getRedemptions(clientId: string, options?: {
  status?: string;
  page?: number;
  limit?: number;
}) {
  await new Promise(resolve => setTimeout(resolve, 500));

  let redemptions = mockRewardRedemptions.filter(r => r.clientId === clientId);

  if (options?.status) {
    redemptions = redemptions.filter(r => r.status === options.status);
  }

  // Sort by date
  redemptions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Pagination
  const page = options?.page || 1;
  const limit = options?.limit || 10;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: redemptions.slice(start, end),
    total: redemptions.length,
    page,
    limit,
    totalPages: Math.ceil(redemptions.length / limit)
  };
}

// Tier Benefits
export async function getTierBenefits() {
  await new Promise(resolve => setTimeout(resolve, 200));
  return tierBenefits;
}

// Loyalty Stats
export async function getLoyaltyStats() {
  await new Promise(resolve => setTimeout(resolve, 500));

  const totalMembers = mockLoyaltyPrograms.length;
  const activeMembers = mockLoyaltyPrograms.filter(p => p.isActive).length;

  const tierCounts = tierBenefits.reduce((acc, tier) => {
    acc[tier.tier] = mockLoyaltyPrograms.filter(p => p.tier === tier.tier).length;
    return acc;
  }, {} as Record<string, number>);

  const totalPoints = mockLoyaltyPrograms.reduce((acc, p) => acc + p.points, 0);
  const totalLifetimePoints = mockLoyaltyPrograms.reduce((acc, p) => acc + p.lifetimePoints, 0);
  const totalRedemptions = mockRewardRedemptions.length;
  const totalRewardsAvailable = mockLoyaltyRewards.filter(r => r.isActive).length;

  return {
    totalMembers,
    activeMembers,
    tierCounts,
    totalPoints,
    totalLifetimePoints,
    totalRedemptions,
    totalRewardsAvailable
  };
}