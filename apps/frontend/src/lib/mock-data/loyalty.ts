import { faker } from "@faker-js/faker";
import type {
  LoyaltyProgram,
  PointsTransaction,
  LoyaltyReward,
  RewardRedemption,
  TierBenefit
} from "../schemas/loyalty.schema";
import {
  LoyaltyTier,
  PointsTransactionType,
  RewardType
} from "../schemas/loyalty.schema";
import { mockClients } from "./clients";

export const tierBenefits: TierBenefit[] = [
  {
    tier: LoyaltyTier.BRONZE,
    name: "Bronze",
    pointsRequired: 0,
    discountPercentage: 0,
    benefits: [
      "Earn 1 point per $1 spent",
      "Birthday bonus points",
      "Member-only newsletter"
    ],
    color: "#CD7F32",
    icon: "bronze-medal"
  },
  {
    tier: LoyaltyTier.SILVER,
    name: "Silver",
    pointsRequired: 1000,
    discountPercentage: 5,
    benefits: [
      "Earn 1.5 points per $1 spent",
      "5% discount on all bookings",
      "Priority customer support",
      "Early access to sales"
    ],
    color: "#C0C0C0",
    icon: "silver-medal"
  },
  {
    tier: LoyaltyTier.GOLD,
    name: "Gold",
    pointsRequired: 5000,
    discountPercentage: 10,
    benefits: [
      "Earn 2 points per $1 spent",
      "10% discount on all bookings",
      "Free seat selection",
      "1 free night upgrade per year",
      "Complimentary travel insurance"
    ],
    color: "#FFD700",
    icon: "gold-medal"
  },
  {
    tier: LoyaltyTier.PLATINUM,
    name: "Platinum",
    pointsRequired: 15000,
    discountPercentage: 15,
    benefits: [
      "Earn 2.5 points per $1 spent",
      "15% discount on all bookings",
      "Free premium seat selection",
      "2 free night upgrades per year",
      "Airport lounge access",
      "Dedicated account manager"
    ],
    color: "#E5E4E2",
    icon: "platinum-medal"
  },
  {
    tier: LoyaltyTier.DIAMOND,
    name: "Diamond",
    pointsRequired: 50000,
    discountPercentage: 20,
    benefits: [
      "Earn 3 points per $1 spent",
      "20% discount on all bookings",
      "Unlimited free upgrades",
      "Complimentary companion ticket annually",
      "VIP airport services",
      "Exclusive concierge service",
      "Invitation to VIP events"
    ],
    color: "#B9F2FF",
    icon: "diamond"
  }
];

export const generateLoyaltyProgram = (clientId?: string): LoyaltyProgram => {
  const tier = faker.helpers.arrayElement(Object.values(LoyaltyTier));
  const tierBenefit = tierBenefits.find(b => b.tier === tier)!;
  const lifetimePoints = faker.number.int({
    min: tierBenefit.pointsRequired,
    max: tierBenefit.pointsRequired * 3
  });
  const points = faker.number.int({ min: 0, max: lifetimePoints });

  // Calculate points to next tier
  const currentTierIndex = tierBenefits.findIndex(b => b.tier === tier);
  const nextTier = currentTierIndex < tierBenefits.length - 1 ? tierBenefits[currentTierIndex + 1] : null;
  const pointsToNextTier = nextTier ? nextTier.pointsRequired - lifetimePoints : 0;

  return {
    id: faker.string.uuid(),
    clientId: clientId || faker.helpers.arrayElement(mockClients).id,
    tier,
    points,
    lifetimePoints,

    tierStartDate: faker.date.past({ years: 1 }),
    tierEndDate: faker.date.future({ years: 1 }),
    pointsToNextTier: Math.max(0, pointsToNextTier),

    discountPercentage: tierBenefit.discountPercentage,
    freeUpgradesAvailable: tier === LoyaltyTier.GOLD ? 1 :
                           tier === LoyaltyTier.PLATINUM ? 2 :
                           tier === LoyaltyTier.DIAMOND ? 99 : 0,
    freeNightsAvailable: tier === LoyaltyTier.GOLD ? 1 :
                         tier === LoyaltyTier.PLATINUM ? 2 :
                         tier === LoyaltyTier.DIAMOND ? 5 : 0,

    totalBookings: faker.number.int({ min: 1, max: 50 }),
    totalSpent: lifetimePoints * faker.number.float({ min: 0.8, max: 1.5 }),
    lastActivityDate: faker.date.recent(),

    isActive: faker.datatype.boolean({ probability: 0.95 }),
    autoRenew: faker.datatype.boolean({ probability: 0.9 }),

    joinedAt: faker.date.past({ years: 3 }),
    createdAt: faker.date.past({ years: 3 }),
    updatedAt: faker.date.recent()
  };
};

export const generatePointsTransaction = (loyaltyProgramId: string, clientId: string): PointsTransaction => {
  const type = faker.helpers.arrayElement(Object.values(PointsTransactionType));
  const isEarning = type === PointsTransactionType.EARNED || type === PointsTransactionType.BONUS;
  const points = isEarning ?
    faker.number.int({ min: 10, max: 1000 }) :
    -faker.number.int({ min: 100, max: 5000 });

  const descriptions: Record<string, string[]> = {
    [PointsTransactionType.EARNED]: [
      "Booking #B2024-001 - Mediterranean Cruise",
      "Booking #B2024-002 - Safari Adventure",
      "Booking #B2024-003 - Asian Discovery Tour",
      "Hotel reservation - 5 nights in Paris"
    ],
    [PointsTransactionType.REDEEMED]: [
      "Redeemed for 10% discount coupon",
      "Redeemed for free night upgrade",
      "Redeemed for airport lounge access",
      "Redeemed for companion ticket"
    ],
    [PointsTransactionType.EXPIRED]: [
      "Points expired - inactivity",
      "Annual points expiration"
    ],
    [PointsTransactionType.ADJUSTED]: [
      "Manual adjustment - customer service",
      "Correction for system error",
      "Promotional bonus adjustment"
    ],
    [PointsTransactionType.BONUS]: [
      "Welcome bonus",
      "Birthday bonus - 500 points",
      "Tier upgrade bonus",
      "Referral bonus",
      "Seasonal promotion bonus"
    ]
  };

  return {
    id: faker.string.uuid(),
    loyaltyProgramId,
    clientId,
    type,
    points,
    balance: faker.number.int({ min: 0, max: 50000 }),
    description: faker.helpers.arrayElement(descriptions[type]),
    referenceType: type === PointsTransactionType.EARNED ? 'booking' :
                   type === PointsTransactionType.REDEEMED ? 'reward' :
                   undefined,
    referenceId: faker.datatype.boolean() ? faker.string.uuid() : undefined,
    expiresAt: type === PointsTransactionType.EARNED ? faker.date.future({ years: 2 }) : undefined,
    createdAt: faker.date.past()
  };
};

export const generateLoyaltyReward = (): LoyaltyReward => {
  const type = faker.helpers.arrayElement(Object.values(RewardType));

  const rewards: Record<string, { name: string; description: string; pointsCost: number; value: number }[]> = {
    [RewardType.DISCOUNT]: [
      { name: "10% Off Next Booking", description: "Get 10% discount on your next tour booking", pointsCost: 1000, value: 10 },
      { name: "15% Off Next Booking", description: "Get 15% discount on your next tour booking", pointsCost: 1500, value: 15 },
      { name: "20% Off Next Booking", description: "Get 20% discount on your next tour booking", pointsCost: 2000, value: 20 },
      { name: "$50 Travel Voucher", description: "Redeem for $50 off any booking", pointsCost: 500, value: 50 }
    ],
    [RewardType.FREE_UPGRADE]: [
      { name: "Free Room Upgrade", description: "Complimentary room upgrade at any partner hotel", pointsCost: 3000, value: 150 },
      { name: "Free Seat Upgrade", description: "Upgrade to premium seats on any flight", pointsCost: 2000, value: 100 },
      { name: "Tour Package Upgrade", description: "Upgrade to premium tour package", pointsCost: 4000, value: 200 }
    ],
    [RewardType.FREE_NIGHT]: [
      { name: "Free Hotel Night", description: "One complimentary night at select hotels", pointsCost: 5000, value: 250 },
      { name: "Weekend Getaway", description: "Two nights free at partner resorts", pointsCost: 8000, value: 500 }
    ],
    [RewardType.FREE_TRANSFER]: [
      { name: "Airport Transfer", description: "Free airport transfer service", pointsCost: 1500, value: 75 },
      { name: "City Tour Transfer", description: "Complimentary transfers for city tours", pointsCost: 1000, value: 50 }
    ],
    [RewardType.CASHBACK]: [
      { name: "$25 Cashback", description: "Get $25 cashback on your account", pointsCost: 250, value: 25 },
      { name: "$100 Cashback", description: "Get $100 cashback on your account", pointsCost: 900, value: 100 }
    ],
    [RewardType.GIFT]: [
      { name: "Travel Kit", description: "Premium travel accessory kit", pointsCost: 2500, value: 120 },
      { name: "Luggage Set", description: "Designer luggage set", pointsCost: 10000, value: 500 },
      { name: "Travel Insurance", description: "One year of complimentary travel insurance", pointsCost: 6000, value: 300 }
    ]
  };

  const reward = faker.helpers.arrayElement(rewards[type]);

  return {
    id: faker.string.uuid(),
    name: reward.name,
    description: reward.description,
    type,
    pointsCost: reward.pointsCost,
    value: reward.value,

    tierRequired: faker.datatype.boolean({ probability: 0.3 }) ?
      faker.helpers.arrayElement([LoyaltyTier.GOLD, LoyaltyTier.PLATINUM, LoyaltyTier.DIAMOND]) :
      undefined,
    validFrom: faker.date.recent({ days: 30 }),
    validTo: faker.date.future({ years: 1 }),
    stock: faker.datatype.boolean({ probability: 0.4 }) ? faker.number.int({ min: 10, max: 100 }) : undefined,
    maxPerClient: faker.datatype.boolean({ probability: 0.3 }) ? faker.number.int({ min: 1, max: 3 }) : undefined,

    imageUrl: faker.image.urlLoremFlickr({ category: 'travel' }),
    terms: faker.lorem.paragraph(),

    isActive: faker.datatype.boolean({ probability: 0.9 }),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent()
  };
};

export const generateRewardRedemption = (loyaltyProgramId: string, clientId: string, rewardId: string): RewardRedemption => {
  const status = faker.helpers.arrayElement(['pending', 'confirmed', 'used', 'cancelled', 'expired'] as const);

  return {
    id: faker.string.uuid(),
    loyaltyProgramId,
    clientId,
    rewardId,
    pointsUsed: faker.number.int({ min: 100, max: 10000 }),

    status,
    usedAt: status === 'used' ? faker.date.recent() : undefined,
    expiresAt: faker.date.future({ years: 1 }),

    redemptionCode: faker.string.alphanumeric({ length: 10 }).toUpperCase(),

    createdAt: faker.date.past(),
    updatedAt: faker.date.recent()
  };
};

// Generate mock data
export const mockLoyaltyPrograms: LoyaltyProgram[] = mockClients
  .slice(0, Math.floor(mockClients.length * 0.7)) // 70% of clients have loyalty program
  .map(client => generateLoyaltyProgram(client.id));

export const mockPointsTransactions: PointsTransaction[] = mockLoyaltyPrograms.flatMap(program =>
  Array.from({ length: faker.number.int({ min: 5, max: 20 }) }, () =>
    generatePointsTransaction(program.id, program.clientId)
  )
);

export const mockLoyaltyRewards: LoyaltyReward[] = Array.from({ length: 25 }, generateLoyaltyReward);

export const mockRewardRedemptions: RewardRedemption[] = mockLoyaltyPrograms.flatMap(program =>
  Array.from({ length: faker.number.int({ min: 0, max: 5 }) }, () =>
    generateRewardRedemption(
      program.id,
      program.clientId,
      faker.helpers.arrayElement(mockLoyaltyRewards).id
    )
  )
);