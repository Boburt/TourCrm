"use client";

import { useEffect, useState } from "react";
import { Calculator, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Transfer,
  Visa,
  Meal,
  ExtraService,
  PackagePricing,
} from "@/lib/schemas/package.schema";
import { PackageFlight } from "./flight-input-form";

interface PackagePricingCalculatorProps {
  flights: PackageFlight[];
  hotelCount: number;
  transfers: Transfer[];
  visas: Visa[];
  meals: Meal[];
  extras: ExtraService[];
  onPricingChange: (pricing: PackagePricing) => void;
}

export function PackagePricingCalculator({
  flights,
  hotelCount,
  transfers,
  visas,
  meals,
  extras,
  onPricingChange,
}: PackagePricingCalculatorProps) {
  const [hotelCostPerNight, setHotelCostPerNight] = useState(100);
  const [nights, setNights] = useState(7);
  const [marginPercent, setMarginPercent] = useState(20);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("fixed");

  const calculatePricing = (): PackagePricing => {
    const flightCost = flights.reduce((sum, f) => sum + f.price, 0);
    const hotelCost = hotelCount * hotelCostPerNight * nights;
    const transferCost = transfers.reduce((sum, t) => sum + t.price, 0);
    const visaCost = visas.reduce((sum, v) => sum + v.price, 0);
    const mealsCost = meals.reduce((sum, m) => sum + m.price, 0);
    const extrasCost = extras.reduce((sum, e) => sum + e.price * e.quantity, 0);

    const totalCost =
      flightCost + hotelCost + transferCost + visaCost + mealsCost + extrasCost;
    const marginAmount = totalCost * (marginPercent / 100);
    const totalPrice = totalCost + marginAmount;

    let finalDiscount = discount;
    if (discountType === "percent") {
      finalDiscount = totalPrice * (discount / 100);
    }

    const finalPrice = Math.max(0, totalPrice - finalDiscount);

    return {
      flightCost,
      hotelCost,
      transferCost,
      visaCost,
      mealsCost,
      extrasCost,
      totalCost,
      marginPercent,
      marginAmount,
      totalPrice,
      discount,
      discountType,
      finalPrice,
    };
  };

  useEffect(() => {
    const pricing = calculatePricing();
    onPricingChange(pricing);
  }, [
    flights,
    hotelCount,
    hotelCostPerNight,
    nights,
    transfers,
    visas,
    meals,
    extras,
    marginPercent,
    discount,
    discountType,
  ]);

  const pricing = calculatePricing();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Cost Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Flights ({flights.length})</span>
              <span className="font-medium">${pricing.flightCost.toFixed(2)}</span>
            </div>

            <div className="space-y-2 border rounded-lg p-3 bg-muted/30">
              <div className="flex justify-between items-center text-sm">
                <span>Hotels ({hotelCount})</span>
                <span className="font-medium">${pricing.hotelCost.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Cost per night ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="10"
                    value={hotelCostPerNight}
                    onChange={(e) =>
                      setHotelCostPerNight(parseFloat(e.target.value) || 0)
                    }
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Nights</Label>
                  <Input
                    type="number"
                    min="1"
                    value={nights}
                    onChange={(e) => setNights(parseInt(e.target.value) || 1)}
                    className="h-8"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between text-sm">
              <span>Transfers ({transfers.length})</span>
              <span className="font-medium">${pricing.transferCost.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span>Visas ({visas.length})</span>
              <span className="font-medium">${pricing.visaCost.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span>Meals ({meals.length})</span>
              <span className="font-medium">${pricing.mealsCost.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span>Extra Services ({extras.length})</span>
              <span className="font-medium">${pricing.extrasCost.toFixed(2)}</span>
            </div>

            <Separator />

            <div className="flex justify-between font-semibold">
              <span>Total Cost</span>
              <span>${pricing.totalCost.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pricing & Margin
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Margin Percentage (%)</Label>
            <Input
              type="number"
              min="0"
              max="100"
              step="5"
              value={marginPercent}
              onChange={(e) => setMarginPercent(parseFloat(e.target.value) || 0)}
            />
            <p className="text-xs text-muted-foreground">
              Margin amount: ${pricing.marginAmount.toFixed(2)}
            </p>
          </div>

          <Separator />

          <div className="flex justify-between text-lg font-semibold">
            <span>Total Price (with margin)</span>
            <span>${pricing.totalPrice.toFixed(2)}</span>
          </div>

          <Separator />

          <div className="space-y-3">
            <Label>Discount</Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Input
                  type="number"
                  min="0"
                  step="10"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  placeholder="Discount"
                />
              </div>
              <div>
                <Select
                  value={discountType}
                  onValueChange={(value: "percent" | "fixed") =>
                    setDiscountType(value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed ($)</SelectItem>
                    <SelectItem value="percent">Percent (%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {discount > 0 && (
              <p className="text-xs text-muted-foreground">
                Discount amount: $
                {discountType === "percent"
                  ? (pricing.totalPrice * (discount / 100)).toFixed(2)
                  : discount.toFixed(2)}
              </p>
            )}
          </div>

          <Separator />

          <div className="flex justify-between text-xl font-bold text-primary">
            <span>Final Price</span>
            <span>${pricing.finalPrice.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cost</span>
              <span>${pricing.totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Margin ({pricing.marginPercent}%)
              </span>
              <span className="text-green-600">
                +${pricing.marginAmount.toFixed(2)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-red-600">
                  -$
                  {(discountType === "percent"
                    ? pricing.totalPrice * (discount / 100)
                    : discount
                  ).toFixed(2)}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Client Pays</span>
              <span className="text-primary">${pricing.finalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Profit</span>
              <span>
                $
                {(
                  pricing.finalPrice -
                  pricing.totalCost -
                  (discountType === "percent"
                    ? pricing.totalPrice * (discount / 100)
                    : discount)
                ).toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}