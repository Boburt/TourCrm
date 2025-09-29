"use client";

import { useState, useEffect } from "react";
import {
  Trophy,
  Users,
  Star,
  TrendingUp,
  Gift,
  History,
  Plus,
  Minus
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TierCard } from "@/components/loyalty/tier-card";
import { RewardsGrid } from "@/components/loyalty/rewards-grid";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  getLoyaltyPrograms,
  getLoyaltyRewards,
  getLoyaltyStats,
  getTierBenefits,
  getPointsTransactions,
  redeemReward
} from "@/app/actions/loyalty.actions";
import type {
  LoyaltyProgram,
  LoyaltyReward,
  PointsTransaction,
  TierBenefit
} from "@/lib/schemas/loyalty.schema";
import { format } from "date-fns";

export default function LoyaltyPage() {
  const [programs, setPrograms] = useState<LoyaltyProgram[]>([]);
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [tierBenefits, setTierBenefits] = useState<TierBenefit[]>([]);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgram, setSelectedProgram] = useState<LoyaltyProgram | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedProgram) {
      loadTransactions(selectedProgram.id);
    }
  }, [selectedProgram]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [programsData, rewardsData, statsData, tiersData] = await Promise.all([
        getLoyaltyPrograms({ isActive: true, limit: 10 }),
        getLoyaltyRewards({ isActive: true }),
        getLoyaltyStats(),
        getTierBenefits()
      ]);

      setPrograms(programsData.data);
      setRewards(rewardsData.data);
      setStats(statsData);
      setTierBenefits(tiersData);

      if (programsData.data.length > 0) {
        setSelectedProgram(programsData.data[0]);
      }
    } catch (error) {
      console.error("Failed to load loyalty data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async (programId: string) => {
    try {
      const data = await getPointsTransactions(programId, { limit: 20 });
      setTransactions(data.data);
    } catch (error) {
      console.error("Failed to load transactions:", error);
    }
  };

  const handleRedeemReward = async (reward: LoyaltyReward) => {
    if (!selectedProgram) return;

    await redeemReward(selectedProgram.id, selectedProgram.clientId, reward.id);
    loadData();
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">Loading loyalty program...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Loyalty Program</h1>
          <p className="text-muted-foreground">Manage rewards and member benefits</p>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                <Users className="inline mr-2 h-4 w-4" />
                Total Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMembers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeMembers.toLocaleString()} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                <Star className="inline mr-2 h-4 w-4" />
                Total Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPoints.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Available balance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                <Gift className="inline mr-2 h-4 w-4" />
                Redemptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRedemptions.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Total rewards claimed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                <Trophy className="inline mr-2 h-4 w-4" />
                Rewards Available
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRewardsAvailable}</div>
              <p className="text-xs text-muted-foreground">
                Active rewards
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rewards">Rewards Catalog</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="tiers">Tier Benefits</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {selectedProgram && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <TierCard program={selectedProgram} />
              </div>
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Your points activity history</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-right">Points</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((transaction) => (
                          <TableRow key={transaction.id}>
                            <TableCell>{format(transaction.createdAt, "MMM d")}</TableCell>
                            <TableCell>{transaction.description}</TableCell>
                            <TableCell>
                              <Badge variant={transaction.points > 0 ? "default" : "destructive"}>
                                {transaction.type.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              <span className={transaction.points > 0 ? "text-green-600" : "text-red-600"}>
                                {transaction.points > 0 ? "+" : ""}{transaction.points.toLocaleString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">{transaction.balance.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Available Rewards</CardTitle>
                  <CardDescription>Redeem your points for exclusive rewards</CardDescription>
                </div>
                {selectedProgram && (
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    <Star className="mr-2 h-4 w-4" />
                    {selectedProgram.points.toLocaleString()} points available
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {selectedProgram && (
                <RewardsGrid
                  rewards={rewards}
                  program={selectedProgram}
                  onRedeem={handleRedeemReward}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Loyalty Members</CardTitle>
              <CardDescription>View and manage program members</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client ID</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Lifetime Points</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.map((program) => {
                    const tier = tierBenefits.find(t => t.tier === program.tier);
                    return (
                      <TableRow key={program.id}>
                        <TableCell className="font-medium">{program.clientId}</TableCell>
                        <TableCell>
                          <Badge style={{ backgroundColor: tier?.color }}>
                            {tier?.name}
                          </Badge>
                        </TableCell>
                        <TableCell>{program.points.toLocaleString()}</TableCell>
                        <TableCell>{program.lifetimePoints.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={program.isActive ? "default" : "secondary"}>
                            {program.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(program.joinedAt, "MMM d, yyyy")}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tiers" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tierBenefits.map((tier) => {
              const memberCount = stats?.tierCounts[tier.tier] || 0;
              const percentage = stats ? (memberCount / stats.totalMembers) * 100 : 0;

              return (
                <Card key={tier.tier}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{tier.name}</CardTitle>
                      <Badge style={{ backgroundColor: tier.color }}>
                        <Trophy className="mr-1 h-3 w-3" />
                        {tier.tier}
                      </Badge>
                    </div>
                    <CardDescription>
                      {tier.pointsRequired.toLocaleString()} points required
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{memberCount} members</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">
                        {tier.discountPercentage}% discount on all bookings
                      </p>
                      <ul className="space-y-1">
                        {tier.benefits.map((benefit, index) => (
                          <li key={index} className="text-xs text-muted-foreground flex items-start">
                            <span className="mr-2">•</span>
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}