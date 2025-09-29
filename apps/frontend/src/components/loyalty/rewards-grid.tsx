"use client";

import { useState } from "react";
import Image from "next/image";
import { Gift, Star, Lock, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LoyaltyReward, LoyaltyProgram } from "@/lib/schemas/loyalty.schema";
import { tierBenefits } from "@/lib/mock-data/loyalty";
import { toast } from "sonner";

interface RewardsGridProps {
  rewards: LoyaltyReward[];
  program: LoyaltyProgram;
  onRedeem: (reward: LoyaltyReward) => Promise<void>;
}

const rewardTypeColors: Record<string, string> = {
  discount: "bg-green-100 text-green-800",
  free_upgrade: "bg-blue-100 text-blue-800",
  free_night: "bg-purple-100 text-purple-800",
  free_transfer: "bg-orange-100 text-orange-800",
  cashback: "bg-yellow-100 text-yellow-800",
  gift: "bg-pink-100 text-pink-800"
};

export function RewardsGrid({ rewards, program, onRedeem }: RewardsGridProps) {
  const [selectedReward, setSelectedReward] = useState<LoyaltyReward | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const canRedeem = (reward: LoyaltyReward) => {
    if (program.points < reward.pointsCost) return false;
    if (reward.tierRequired) {
      const currentTierIndex = tierBenefits.findIndex(t => t.tier === program.tier);
      const requiredTierIndex = tierBenefits.findIndex(t => t.tier === reward.tierRequired);
      if (currentTierIndex < requiredTierIndex) return false;
    }
    return true;
  };

  const handleRedeem = async () => {
    if (!selectedReward) return;

    setRedeeming(true);
    try {
      await onRedeem(selectedReward);
      toast.success(`Successfully redeemed ${selectedReward.name}!`);
      setSelectedReward(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to redeem reward");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((reward) => {
          const canRedeemReward = canRedeem(reward);
          const tierRequired = reward.tierRequired
            ? tierBenefits.find(t => t.tier === reward.tierRequired)
            : null;

          return (
            <Card
              key={reward.id}
              className={`relative overflow-hidden ${!canRedeemReward ? "opacity-75" : ""}`}
            >
              {reward.imageUrl && (
                <div className="relative h-48 w-full bg-gray-100">
                  <Image
                    src={reward.imageUrl}
                    alt={reward.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{reward.name}</CardTitle>
                  <Badge className={rewardTypeColors[reward.type] || "bg-gray-100"}>
                    {reward.type.replace('_', ' ')}
                  </Badge>
                </div>
                <CardDescription>{reward.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="font-bold text-lg">{reward.pointsCost.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground">points</span>
                  </div>
                  {reward.value > 0 && (
                    <Badge variant="outline">
                      ${reward.value} value
                    </Badge>
                  )}
                </div>

                {tierRequired && (
                  <div className="flex items-center gap-2 text-sm">
                    <Lock className="h-4 w-4" />
                    <span>Requires {tierRequired.name} tier</span>
                  </div>
                )}

                {reward.stock && (
                  <p className="text-sm text-muted-foreground">
                    {reward.stock} remaining
                  </p>
                )}

                <Button
                  className="w-full"
                  disabled={!canRedeemReward}
                  onClick={() => setSelectedReward(reward)}
                >
                  {!canRedeemReward ? (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      {program.points < reward.pointsCost
                        ? "Insufficient Points"
                        : "Tier Required"}
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Redeem Now
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
            <DialogDescription>
              Are you sure you want to redeem this reward?
            </DialogDescription>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium">{selectedReward.name}</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedReward.description}
                </p>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Points Cost</p>
                  <p className="text-xl font-bold">{selectedReward.pointsCost.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Your Balance After</p>
                  <p className="text-xl font-bold">
                    {(program.points - selectedReward.pointsCost).toLocaleString()}
                  </p>
                </div>
              </div>
              {selectedReward.terms && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs font-medium text-yellow-800 mb-1">Terms & Conditions</p>
                  <p className="text-xs text-yellow-700">{selectedReward.terms}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)}>
              Cancel
            </Button>
            <Button onClick={handleRedeem} disabled={redeeming}>
              {redeeming ? (
                "Processing..."
              ) : (
                <>
                  <Gift className="mr-2 h-4 w-4" />
                  Confirm Redemption
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}