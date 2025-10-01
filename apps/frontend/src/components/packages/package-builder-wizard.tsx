"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { createPackage, calculatePackagePricing } from "@/app/actions";
import {
  Transfer,
  Visa,
  Meal,
  ExtraService,
  PackagePricing,
} from "@/lib/schemas/package.schema";
import { FlightInputForm, PackageFlight } from "./flight-input-form";
import { PackagePricingCalculator } from "./package-pricing-calculator";

const basicInfoSchema = z.object({
  name: z.string().min(1, "Package name is required"),
  description: z.string().optional(),
  destination: z.string().min(1, "Destination is required"),
  startDate: z.string(),
  endDate: z.string(),
  maxParticipants: z.number().min(1).default(1),
});

export function PackageBuilderWizard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const [flights, setFlights] = useState<PackageFlight[]>([]);
  const [selectedHotels, setSelectedHotels] = useState<string[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [visas, setVisas] = useState<Visa[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [extras, setExtras] = useState<ExtraService[]>([]);
  const [pricing, setPricing] = useState<PackagePricing | null>(null);

  const form = useForm({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      name: "",
      description: "",
      destination: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      maxParticipants: 1,
    },
  });

  const markStepComplete = (step: string) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step]);
    }
  };

  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const onSubmit = async (values: z.infer<typeof basicInfoSchema>) => {
    if (!pricing) {
      toast.error("Please configure pricing before submitting");
      setActiveTab("pricing");
      return;
    }

    setIsSubmitting(true);

    try {
      const duration = calculateDuration(values.startDate, values.endDate);

      const packageData = {
        name: values.name,
        description: values.description || "",
        status: "draft" as const,
        destination: values.destination,
        startDate: new Date(values.startDate),
        endDate: new Date(values.endDate),
        duration,
        maxParticipants: values.maxParticipants,
        flights,
        hotelIds: selectedHotels,
        transfers,
        visas,
        meals,
        extras,
        tourIds: [],
        pricing,
        inclusions: [],
        exclusions: [],
        tags: [],
        photos: [],
        charterFlights: [],
        isPublic: false,
        createdBy: "current-user",
      };

      const result = await createPackage(packageData);

      if (result.success) {
        toast.success("Package created successfully");
        router.push("/dashboard/packages");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to create package");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { value: "basic", label: "Basic Info", step: 1 },
    { value: "flights", label: "Flights", step: 2 },
    { value: "hotels", label: "Hotels", step: 3 },
    { value: "transfers", label: "Transfers", step: 4 },
    { value: "visas", label: "Visas", step: 5 },
    { value: "extras", label: "Extras", step: 6 },
    { value: "pricing", label: "Pricing", step: 7 },
    { value: "review", label: "Review", step: 8 },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-8">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="relative">
                {completedSteps.includes(tab.value) && (
                  <Check className="h-3 w-3 absolute -top-1 -right-1 text-green-600" />
                )}
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Enter the basic details for the package
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Package Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Golden Ring of Uzbekistan"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the package..."
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination</FormLabel>
                      <FormControl>
                        <Input placeholder="Samarkand, Uzbekistan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="maxParticipants"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Participants</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value) || 1)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("basic");
                    setActiveTab("flights");
                  }}
                  className="ml-auto"
                >
                  Next: Flights
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="flights">
            <Card>
              <CardHeader>
                <CardTitle>Flight Information</CardTitle>
                <CardDescription>
                  Add flight details for the package
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FlightInputForm
                  flights={flights}
                  onFlightsChange={setFlights}
                />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("basic")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("flights");
                    setActiveTab("hotels");
                  }}
                >
                  Next: Hotels
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="hotels">
            <Card>
              <CardHeader>
                <CardTitle>Hotel Selection</CardTitle>
                <CardDescription>
                  Select hotels for the package (placeholder - full implementation pending)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Hotel selection interface will be implemented here. For now, you can continue to the next step.
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("flights")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("hotels");
                    setActiveTab("transfers");
                  }}
                >
                  Next: Transfers
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="transfers">
            <Card>
              <CardHeader>
                <CardTitle>Transfers</CardTitle>
                <CardDescription>
                  Add transfer details (placeholder - full implementation pending)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Transfer management interface will be implemented here.
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("hotels")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("transfers");
                    setActiveTab("visas");
                  }}
                >
                  Next: Visas
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="visas">
            <Card>
              <CardHeader>
                <CardTitle>Visa Requirements</CardTitle>
                <CardDescription>
                  Add visa information (placeholder - full implementation pending)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Visa management interface will be implemented here.
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("transfers")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("visas");
                    setActiveTab("extras");
                  }}
                >
                  Next: Extras
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="extras">
            <Card>
              <CardHeader>
                <CardTitle>Extra Services</CardTitle>
                <CardDescription>
                  Add additional services (placeholder - full implementation pending)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Extra services interface will be implemented here.
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("visas")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    markStepComplete("extras");
                    setActiveTab("pricing");
                  }}
                >
                  Next: Pricing
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="pricing">
            <Card>
              <CardHeader>
                <CardTitle>Package Pricing</CardTitle>
                <CardDescription>
                  Configure pricing and margins for the package
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PackagePricingCalculator
                  flights={flights}
                  hotelCount={selectedHotels.length}
                  transfers={transfers}
                  visas={visas}
                  meals={meals}
                  extras={extras}
                  onPricingChange={setPricing}
                />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("extras")}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (pricing) {
                      markStepComplete("pricing");
                      setActiveTab("review");
                    } else {
                      toast.error("Please configure pricing first");
                    }
                  }}
                >
                  Next: Review
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="review">
            <Card>
              <CardHeader>
                <CardTitle>Review & Submit</CardTitle>
                <CardDescription>
                  Review all package details before submitting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Basic Information</h3>
                  <div className="text-sm space-y-1">
                    <p><span className="font-medium">Name:</span> {form.watch("name")}</p>
                    <p><span className="font-medium">Destination:</span> {form.watch("destination")}</p>
                    <p><span className="font-medium">Duration:</span> {calculateDuration(form.watch("startDate"), form.watch("endDate"))} days</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Components</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{flights.length} Flights</Badge>
                    <Badge variant="secondary">{selectedHotels.length} Hotels</Badge>
                    <Badge variant="secondary">{transfers.length} Transfers</Badge>
                    <Badge variant="secondary">{visas.length} Visas</Badge>
                    <Badge variant="secondary">{extras.length} Extras</Badge>
                  </div>
                </div>

                {pricing && (
                  <div>
                    <h3 className="font-semibold mb-2">Pricing</h3>
                    <div className="text-sm space-y-1">
                      <p><span className="font-medium">Total Cost:</span> ${pricing.totalCost.toFixed(2)}</p>
                      <p><span className="font-medium">Margin:</span> {pricing.marginPercent}% (${pricing.marginAmount.toFixed(2)})</p>
                      <p><span className="font-medium">Total Price:</span> ${pricing.totalPrice.toFixed(2)}</p>
                      {pricing.discount > 0 && (
                        <p><span className="font-medium">Discount:</span> ${pricing.discount.toFixed(2)}</p>
                      )}
                      <p className="text-lg font-bold"><span className="font-medium">Final Price:</span> ${pricing.finalPrice.toFixed(2)}</p>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("pricing")}
                >
                  Previous
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Package"
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}