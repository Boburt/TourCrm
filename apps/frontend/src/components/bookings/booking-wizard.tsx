"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { BookingWizardStepper } from "./booking-wizard-stepper";
import { createBooking } from "@/app/actions/bookings.actions";
import { getClients } from "@/app/actions/clients.actions";
import { getHotels } from "@/app/actions/hotels.actions";
import type { Client } from "@/lib/schemas/client.schema";
import type { Hotel, Room } from "@/lib/schemas/hotel.schema";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const getSteps = (t: any) => [
  { id: 1, title: t("bookings.wizard.selectClient"), description: t("bookings.wizard.chooseClient") },
  { id: 2, title: t("bookings.wizard.selectAccommodation"), description: t("bookings.wizard.hotelRoomDates") },
  { id: 3, title: t("bookings.wizard.confirmBooking"), description: t("bookings.wizard.reviewConfirm") },
];

const getStep1Schema = (t: any) => z.object({
  clientId: z.string().uuid(t("bookings.wizard.pleaseSelectClient")),
});

const getStep2Schema = (t: any) => z.object({
  hotelId: z.string().uuid(t("bookings.wizard.pleaseSelectHotel")),
  roomId: z.string().uuid(t("bookings.wizard.pleaseSelectRoom")),
  checkInDate: z.date({ message: t("bookings.wizard.checkInRequired") }),
  checkOutDate: z.date({ message: t("bookings.wizard.checkOutRequired") }),
  adults: z.number().min(1, t("bookings.wizard.adultRequired")),
  children: z.number().min(0),
  infants: z.number().min(0),
});

const step3Schema = z.object({
  specialRequests: z.string().optional(),
  mealPlan: z.enum([
    "none",
    "breakfast",
    "half_board",
    "full_board",
    "all_inclusive",
  ]),
});

// bookingFormSchema will be created in the component after we have the t function
// Type will be inferred inside the component

interface BookingWizardProps {
  clients: Client[];
  hotels: Hotel[];
  rooms: Room[];
}

export function BookingWizard({ clients, hotels, rooms }: BookingWizardProps) {
  const t = useTranslations();
  const router = useRouter();

  // Create schemas with translations
  const step1Schema = getStep1Schema(t);
  const step2Schema = getStep2Schema(t);
  const bookingFormSchema = step1Schema.merge(step2Schema).merge(step3Schema);
  type BookingFormValues = z.infer<typeof bookingFormSchema>;
  const steps = getSteps(t);
  const [currentStep, setCurrentStep] = React.useState(1);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      adults: 2,
      children: 0,
      infants: 0,
      mealPlan: "breakfast",
      specialRequests: "",
    },
  });

  const watchHotelId = form.watch("hotelId");
  const watchCheckInDate = form.watch("checkInDate");
  const watchCheckOutDate = form.watch("checkOutDate");
  const watchRoomId = form.watch("roomId");
  const watchClientId = form.watch("clientId");

  const filteredRooms = React.useMemo(() => {
    if (!watchHotelId) return [];
    return rooms.filter(
      (room) => room.hotelId === watchHotelId && room.status === "available"
    );
  }, [watchHotelId, rooms]);

  const selectedClient = React.useMemo(() => {
    return clients.find((c) => c.id === watchClientId);
  }, [watchClientId, clients]);

  const selectedHotel = React.useMemo(() => {
    return hotels.find((h) => h.id === watchHotelId);
  }, [watchHotelId, hotels]);

  const selectedRoom = React.useMemo(() => {
    return rooms.find((r) => r.id === watchRoomId);
  }, [watchRoomId, rooms]);

  const nights = React.useMemo(() => {
    if (!watchCheckInDate || !watchCheckOutDate) return 0;
    const diff = watchCheckOutDate.getTime() - watchCheckInDate.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [watchCheckInDate, watchCheckOutDate]);

  const totalPrice = React.useMemo(() => {
    if (!selectedRoom || nights <= 0) return 0;
    return selectedRoom.pricePerNight * nights;
  }, [selectedRoom, nights]);

  const handleNext = async () => {
    let isValid = false;

    if (currentStep === 1) {
      isValid = await form.trigger(["clientId"]);
    } else if (currentStep === 2) {
      isValid = await form.trigger([
        "hotelId",
        "roomId",
        "checkInDate",
        "checkOutDate",
        "adults",
        "children",
        "infants",
      ]);
    }

    if (isValid) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const onSubmit = async (data: BookingFormValues) => {
    setIsSubmitting(true);

    try {
      const primaryGuest = {
        id: crypto.randomUUID(),
        firstName: selectedClient?.firstName || "",
        lastName: selectedClient?.lastName || "",
        middleName: selectedClient?.middleName,
        isPrimary: true,
      };

      const bookingData = {
        type: "individual" as const,
        status: "pending" as const,
        clientId: data.clientId,
        hotelId: data.hotelId,
        roomId: data.roomId,
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        nights,
        adults: data.adults,
        children: data.children,
        infants: data.infants,
        guests: [primaryGuest],
        roomPrice: selectedRoom?.pricePerNight || 0,
        extraServices: [],
        discount: 0,
        discountType: "fixed" as const,
        totalPrice,
        paymentStatus: "unpaid" as const,
        specialRequests: data.specialRequests,
        mealPlan: data.mealPlan,
        source: "agent" as const,
        createdBy: "current-user-id",
      };

      const result = await createBooking(bookingData);

      if (result.success) {
        toast.success(t("bookings.bookingCreated"));
        router.push("/dashboard/bookings");
      } else {
        toast.error(result.error || t("bookings.wizard.createBookingFailed"));
      }
    } catch (error) {
      toast.error(t("bookings.wizard.bookingError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <BookingWizardStepper steps={steps} currentStep={currentStep} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("bookings.wizard.selectClient")}</CardTitle>
                <CardDescription>
                  {t("bookings.wizard.chooseClientBooking")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("bookings.wizard.client")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("bookings.wizard.selectAClient")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.firstName} {client.middleName}{" "}
                              {client.lastName} - {client.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {t("bookings.wizard.selectClientBooking")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("bookings.wizard.selectAccommodation")}</CardTitle>
                <CardDescription>{t("bookings.wizard.chooseHotelRoom")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="hotelId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("bookings.wizard.hotel")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("bookings.wizard.selectAHotel")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {hotels.map((hotel) => (
                            <SelectItem key={hotel.id} value={hotel.id}>
                              {hotel.name} - {hotel.address.city},{" "}
                              {hotel.address.country}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("bookings.wizard.room")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={!watchHotelId}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("bookings.wizard.selectARoom")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {filteredRooms.map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                              Room {room.roomNumber} - {room.type} ($
                              {room.pricePerNight}/night)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {!watchHotelId
                          ? t("bookings.wizard.selectHotelFirst")
                          : filteredRooms.length === 0
                            ? t("bookings.wizard.noAvailableRooms")
                            : t("bookings.wizard.selectAvailableRoom")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="checkInDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>{t("bookings.wizard.checkInDate")}</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>{t("bookings.wizard.pickDate")}</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="checkOutDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>{t("bookings.wizard.checkOutDate")}</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>{t("bookings.wizard.pickDate")}</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date() ||
                                (watchCheckInDate && date <= watchCheckInDate)
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="adults"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("bookings.adults")}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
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

                  <FormField
                    control={form.control}
                    name="children"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("bookings.children")}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="infants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("bookings.infants")}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("bookings.wizard.confirmBooking")}</CardTitle>
                <CardDescription>
                  {t("bookings.wizard.reviewBookingDetails")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">{t("bookings.wizard.clientInformation")}</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedClient?.firstName} {selectedClient?.middleName}{" "}
                      {selectedClient?.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedClient?.email}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">{t("bookings.wizard.accommodation")}</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedHotel?.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Room {selectedRoom?.roomNumber} - {selectedRoom?.type}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">{t("bookings.wizard.dates")}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t("bookings.wizard.checkInLabel")}{" "}
                      {watchCheckInDate && format(watchCheckInDate, "PPP")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t("bookings.wizard.checkOutLabel")}{" "}
                      {watchCheckOutDate && format(watchCheckOutDate, "PPP")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {nights} {nights !== 1 ? t("bookings.nights") : t("bookings.wizard.night")}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">{t("bookings.guests")}</h3>
                    <p className="text-sm text-muted-foreground">
                      {form.getValues("adults")} {t("bookings.wizard.adultGuests")},{" "}
                      {form.getValues("children")} {t("bookings.wizard.childGuests")},{" "}
                      {form.getValues("infants")} {t("bookings.wizard.infantGuests")}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">{t("bookings.totalPrice")}</h3>
                    <p className="text-2xl font-bold">
                      ${totalPrice.toFixed(2)}
                    </p>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="mealPlan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("bookings.mealPlan")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("bookings.wizard.selectMealPlan")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">{t("bookings.wizard.none")}</SelectItem>
                          <SelectItem value="breakfast">{t("bookings.wizard.breakfast")}</SelectItem>
                          <SelectItem value="half_board">{t("bookings.wizard.halfBoard")}</SelectItem>
                          <SelectItem value="full_board">{t("bookings.wizard.fullBoard")}</SelectItem>
                          <SelectItem value="all_inclusive">
                            {t("bookings.wizard.allInclusive")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="specialRequests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("bookings.specialRequests")}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t("bookings.wizard.specialRequestsPlaceholder")}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {t("bookings.wizard.specialRequestsDescription")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              {t("common.back")}
            </Button>
            {currentStep < 3 ? (
              <Button type="button" onClick={handleNext}>
                {t("common.next")}
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("bookings.confirmBooking")}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
