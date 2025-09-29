import { z } from "zod";

export const LoyaltyTier = {
  BRONZE: "bronze",
  SILVER: "silver",
  GOLD: "gold",
  PLATINUM: "platinum",
  DIAMOND: "diamond"
} as const;

export const PointsTransactionType = {
  EARNED: "earned",
  REDEEMED: "redeemed",
  EXPIRED: "expired",
  ADJUSTED: "adjusted",
  BONUS: "bonus"
} as const;

export const RewardType = {
  DISCOUNT: "discount",
  FREE_UPGRADE: "free_upgrade",
  FREE_NIGHT: "free_night",
  FREE_TRANSFER: "free_transfer",
  CASHBACK: "cashback",
  GIFT: "gift"
} as const;

export const loyaltyProgramSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  tier: z.enum(Object.values(LoyaltyTier) as [string, ...string[]]),
  points: z.number().default(0),
  lifetimePoints: z.number().default(0),

  // Tier progress
  tierStartDate: z.date(),
  tierEndDate: z.date(),
  pointsToNextTier: z.number(),

  // Benefits
  discountPercentage: z.number().default(0),
  freeUpgradesAvailable: z.number().default(0),
  freeNightsAvailable: z.number().default(0),

  // Stats
  totalBookings: z.number().default(0),
  totalSpent: z.number().default(0),
  lastActivityDate: z.date().optional(),

  // Settings
  isActive: z.boolean().default(true),
  autoRenew: z.boolean().default(true),

  joinedAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date()
});

export const pointsTransactionSchema = z.object({
  id: z.string(),
  loyaltyProgramId: z.string(),
  clientId: z.string(),
  type: z.enum(Object.values(PointsTransactionType) as [string, ...string[]]),
  points: z.number(),
  balance: z.number(),
  description: z.string(),
  referenceType: z.string().optional(), // 'booking', 'reward', 'manual'
  referenceId: z.string().optional(),
  expiresAt: z.date().optional(),
  createdAt: z.date()
});

export const loyaltyRewardSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.enum(Object.values(RewardType) as [string, ...string[]]),
  pointsCost: z.number(),
  value: z.number(),

  // Availability
  tierRequired: z.enum(Object.values(LoyaltyTier) as [string, ...string[]]).optional(),
  validFrom: z.date(),
  validTo: z.date(),
  stock: z.number().optional(),
  maxPerClient: z.number().optional(),

  // Images and content
  imageUrl: z.string().optional(),
  terms: z.string(),

  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date()
});

export const rewardRedemptionSchema = z.object({
  id: z.string(),
  loyaltyProgramId: z.string(),
  clientId: z.string(),
  rewardId: z.string(),
  pointsUsed: z.number(),

  // Status
  status: z.enum(['pending', 'confirmed', 'used', 'cancelled', 'expired']),

  // Usage
  usedAt: z.date().optional(),
  expiresAt: z.date(),

  // Code for tracking
  redemptionCode: z.string(),

  createdAt: z.date(),
  updatedAt: z.date()
});

export const tierBenefitSchema = z.object({
  tier: z.enum(Object.values(LoyaltyTier) as [string, ...string[]]),
  name: z.string(),
  pointsRequired: z.number(),
  discountPercentage: z.number(),
  benefits: z.array(z.string()),
  color: z.string(),
  icon: z.string().optional()
});

export type LoyaltyProgram = z.infer<typeof loyaltyProgramSchema>;
export type PointsTransaction = z.infer<typeof pointsTransactionSchema>;
export type LoyaltyReward = z.infer<typeof loyaltyRewardSchema>;
export type RewardRedemption = z.infer<typeof rewardRedemptionSchema>;
export type TierBenefit = z.infer<typeof tierBenefitSchema>;