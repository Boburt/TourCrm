"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Plus, X, MapPin } from "lucide-react";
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
import { toast } from "sonner";
import { createTour } from "@/app/actions";
import { CreateTourSchema, TourPoint } from "@/lib/schemas/tour.schema";

export function TourCreationWizard() {
  const t = useTranslations();

  const basicInfoSchema = z.object({
    name: z.string().min(1, t("toursComponents.tourCreationWizard.tourNameRequired")),
    description: z.string().optional(),
  type: z.enum([
    "city",
    "museum",
    "nature",
    "adventure",
    "cultural",
    "culinary",
    "shopping",
    "custom",
  ]),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  meetingPoint: z.string().min(1, t("toursComponents.tourCreationWizard.meetingPointRequired")),
  difficulty: z.enum(["easy", "moderate", "difficult"]),
});

  const router = useRouter();
  const [activeTab, setActiveTab] = useState("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [routePoints, setRoutePoints] = useState<TourPoint[]>([]);

  const form = useForm<z.infer<typeof basicInfoSchema>>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "city",
      date: new Date().toISOString().split("T")[0],
      startTime: "09:00",
      endTime: "17:00",
      meetingPoint: "",
      difficulty: "easy",
    },
  });

  const addRoutePoint = () => {
    const newPoint: TourPoint = {
      id: crypto.randomUUID(),
      name: "",
      description: "",
      duration: 30,
      order: routePoints.length + 1,
      coordinates: undefined,
    };
    setRoutePoints([...routePoints, newPoint]);
  };

  const removeRoutePoint = (id: string) => {
    setRoutePoints(routePoints.filter((p) => p.id !== id));
  };

  const updateRoutePoint = (id: string, updates: Partial<TourPoint>) => {
    setRoutePoints(
      routePoints.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const onSubmit = async (values: z.infer<typeof basicInfoSchema>) => {
    setIsSubmitting(true);

    try {
      const tourData = {
        ...values,
        date: new Date(values.date),
        status: "scheduled" as const,
        duration: 8,
        guideId: crypto.randomUUID(),
        route: routePoints,
        maxParticipants: 20,
        minParticipants: 1,
        pricePerPerson: 50,
        totalPrice: 0,
        languages: ["ru"],
        included: [t("toursComponents.tourCreationWizard.professionalGuide"), t("toursComponents.tourCreationWizard.transportation")],
        notIncluded: [t("toursComponents.tourCreationWizard.meals"), t("toursComponents.tourCreationWizard.personalExpenses")],
        requirements: [t("toursComponents.tourCreationWizard.comfortableShoes"), t("toursComponents.tourCreationWizard.water")],
        weatherDependent: false,
        photos: [],
        createdBy: "current-user",
      };

      const result = await createTour(tourData);

      if (result.success) {
        toast.success(t("toursComponents.tourCreationWizard.tourCreatedSuccess"));
        router.push("/dashboard/tours");
        router.refresh();
      } else {
        toast.error(result.error || t("toursComponents.tourCreationWizard.failedToCreateTour"));
      }
    } catch (error) {
      toast.error(t("toursComponents.tourCreationWizard.unexpectedError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">{t("toursComponents.tourCreationWizard.tabs.basicInfo")}</TabsTrigger>
            <TabsTrigger value="route">{t("toursComponents.tourCreationWizard.tabs.route")}</TabsTrigger>
            <TabsTrigger value="services">{t("toursComponents.tourCreationWizard.tabs.services")}</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>{t("toursComponents.tourCreationWizard.basicInformation")}</CardTitle>
                <CardDescription>
                  {t("toursComponents.tourCreationWizard.basicInfoDescription")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("toursComponents.tourCreationWizard.tourName")}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t("toursComponents.tourCreationWizard.tourNamePlaceholder")}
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
                      <FormLabel>{t("toursComponents.tourCreationWizard.description")}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t("toursComponents.tourCreationWizard.descriptionPlaceholder")}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourCreationWizard.tourType")}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("toursComponents.tourCreationWizard.selectType")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="city">{t("toursComponents.tourCreationWizard.cityTour")}</SelectItem>
                            <SelectItem value="museum">{t("toursComponents.tourCreationWizard.museum")}</SelectItem>
                            <SelectItem value="nature">{t("toursComponents.tourCreationWizard.nature")}</SelectItem>
                            <SelectItem value="adventure">{t("toursComponents.tourCreationWizard.adventure")}</SelectItem>
                            <SelectItem value="cultural">{t("toursComponents.tourCreationWizard.cultural")}</SelectItem>
                            <SelectItem value="culinary">{t("toursComponents.tourCreationWizard.culinary")}</SelectItem>
                            <SelectItem value="shopping">{t("toursComponents.tourCreationWizard.shopping")}</SelectItem>
                            <SelectItem value="custom">{t("toursComponents.tourCreationWizard.custom")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourCreationWizard.difficulty")}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("toursComponents.tourCreationWizard.selectDifficulty")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="easy">{t("toursComponents.tourCreationWizard.easy")}</SelectItem>
                            <SelectItem value="moderate">{t("toursComponents.tourCreationWizard.moderate")}</SelectItem>
                            <SelectItem value="difficult">{t("toursComponents.tourCreationWizard.difficult")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourCreationWizard.date")}</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourCreationWizard.startTime")}</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourCreationWizard.endTime")}</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="meetingPoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("toursComponents.tourCreationWizard.meetingPoint")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("toursComponents.tourCreationWizard.meetingPointPlaceholder")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button
                  type="button"
                  onClick={() => setActiveTab("route")}
                  className="ml-auto"
                >
                  {t("toursComponents.tourCreationWizard.nextRoute")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="route">
            <Card>
              <CardHeader>
                <CardTitle>{t("toursComponents.tourCreationWizard.tourRoute")}</CardTitle>
                <CardDescription>
                  {t("toursComponents.tourCreationWizard.routeDescription")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {routePoints.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MapPin className="mx-auto h-12 w-12 mb-2 opacity-50" />
                    <p>{t("toursComponents.tourCreationWizard.noRoutePoints")}</p>
                  </div>
                ) : (
                  routePoints.map((point, index) => (
                    <Card key={point.id}>
                      <CardContent className="pt-6">
                        <div className="flex gap-4">
                          <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1 space-y-4">
                            <Input
                              placeholder={t("toursComponents.tourCreationWizard.pointName")}
                              value={point.name}
                              onChange={(e) =>
                                updateRoutePoint(point.id, {
                                  name: e.target.value,
                                })
                              }
                            />
                            <Textarea
                              placeholder={t("toursComponents.tourCreationWizard.descriptionOptional")}
                              value={point.description || ""}
                              onChange={(e) =>
                                updateRoutePoint(point.id, {
                                  description: e.target.value,
                                })
                              }
                            />
                            <div className="flex gap-2 items-center">
                              <Label>{t("toursComponents.tourCreationWizard.durationMinutes")}</Label>
                              <Input
                                type="number"
                                className="w-24"
                                value={point.duration}
                                onChange={(e) =>
                                  updateRoutePoint(point.id, {
                                    duration: parseInt(e.target.value) || 0,
                                  })
                                }
                              />
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeRoutePoint(point.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addRoutePoint}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t("toursComponents.tourCreationWizard.addRoutePoint")}
                </Button>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("basic")}
                >
                  {t("toursComponents.tourCreationWizard.previous")}
                </Button>
                <Button type="button" onClick={() => setActiveTab("services")}>
                  {t("toursComponents.tourCreationWizard.nextServices")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>{t("toursComponents.tourCreationWizard.servicesOptions")}</CardTitle>
                <CardDescription>
                  {t("toursComponents.tourCreationWizard.servicesDescription")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {t("toursComponents.tourCreationWizard.serviceBookingAvailable")}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("route")}
                >
                  {t("toursComponents.tourCreationWizard.previous")}
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("toursComponents.tourCreationWizard.creating")}
                    </>
                  ) : (
                    t("toursComponents.tourCreationWizard.createTour")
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

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-sm font-medium">{children}</span>;
}
