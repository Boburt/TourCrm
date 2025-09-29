"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Award, TrendingUp, Gift, Star } from "lucide-react";
import type { LoyaltyProgram } from "@/lib/schemas/loyalty.schema";
import { tierBenefits } from "@/lib/mock-data/loyalty";

interface TierCardProps {
  program: LoyaltyProgram;
}

export function TierCard({ program }: TierCardProps) {
  const currentTier = tierBenefits.find(t => t.tier === program.tier)!;
  const currentTierIndex = tierBenefits.findIndex(t => t.tier === program.tier);
  const nextTier = currentTierIndex < tierBenefits.length - 1 ? tierBenefits[currentTierIndex + 1] : null;

  const progressToNextTier = nextTier
    ? ((program.lifetimePoints - currentTier.pointsRequired) /
       (nextTier.pointsRequired - currentTier.pointsRequired)) * 100
    : 100;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Loyalty Status</CardTitle>
            <CardDescription>Your current tier and benefits</CardDescription>
          </div>
          <Badge
            variant="default"
            className="text-lg px-4 py-2"
            style={{ backgroundColor: currentTier.color }}
          >
            <Award className="mr-2 h-4 w-4" />
            {currentTier.name}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress to {nextTier ? nextTier.name : "Max Tier"}</span>
            <span className="font-medium">
              {program.lifetimePoints.toLocaleString()} / {nextTier ? nextTier.pointsRequired.toLocaleString() : currentTier.pointsRequired.toLocaleString()} points
            </span>
          </div>
          <Progress value={progressToNextTier} className="h-2" />
          {nextTier && (
            <p className="text-xs text-muted-foreground">
              {program.pointsToNextTier.toLocaleString()} points to {nextTier.name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="h-4 w-4" />
              Available Points
            </div>
            <p className="text-2xl font-bold">{program.points.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              Lifetime Points
            </div>
            <p className="text-2xl font-bold">{program.lifetimePoints.toLocaleString()}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Your Benefits
          </h4>
          <ul className="space-y-1">
            {currentTier.benefits.map((benefit, index) => (
              <li key={index} className="text-sm text-muted-foreground flex items-start">
                <span className="mr-2">•</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {program.freeUpgradesAvailable > 0 && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium">
              {program.freeUpgradesAvailable} Free Upgrade{program.freeUpgradesAvailable > 1 ? 's' : ''} Available
            </p>
            <p className="text-xs text-muted-foreground">
              Use on your next booking for complimentary room upgrade
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}