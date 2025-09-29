"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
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
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  getTourBookings,
  createTourBooking,
  deleteTourBooking,
} from "@/app/actions";
import { TourBooking } from "@/lib/schemas/tour.schema";

interface TourBookingsManagerProps {
  tourId: string;
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-gray-100 text-gray-800",
};

const typeIcons = {
  transport: "🚌",
  guide: "👤",
  attraction: "🏛️",
  meal: "🍽️",
  other: "📦",
};

export function TourBookingsManager({ tourId }: TourBookingsManagerProps) {
  const t = useTranslations();

  const bookingSchema = z.object({
    type: z.enum(["transport", "guide", "attraction", "meal", "other"]),
    resourceName: z.string().min(1, "Resource name is required"),
    date: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    quantity: z.number().min(1),
    pricePerUnit: z.number().min(0),
  });

  const [bookings, setBookings] = useState<TourBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      type: "transport",
      resourceName: "",
      date: new Date().toISOString().split("T")[0],
      startTime: "09:00",
      endTime: "17:00",
      quantity: 1,
      pricePerUnit: 0,
    },
  });

  useEffect(() => {
    loadBookings();
  }, [tourId]);

  const loadBookings = async () => {
    setLoading(true);
    const result = await getTourBookings(tourId);
    if (result.success) {
      setBookings(result.data);
    }
    setLoading(false);
  };

  const onSubmit = async (values: z.infer<typeof bookingSchema>) => {
    try {
      const totalPrice = values.quantity * values.pricePerUnit;
      const bookingData = {
        tourId,
        type: values.type,
        status: "pending" as const,
        resourceId: crypto.randomUUID(),
        resourceName: values.resourceName,
        date: new Date(values.date),
        startTime: values.startTime,
        endTime: values.endTime,
        quantity: values.quantity,
        pricePerUnit: values.pricePerUnit,
        totalPrice,
        createdBy: "current-user",
      };

      const result = await createTourBooking(bookingData);

      if (result.success) {
        toast.success(t("toursComponents.tourBookingsManager.bookingCreatedSuccess"));
        loadBookings();
        setDialogOpen(false);
        form.reset();
      } else {
        toast.error(result.error || t("toursComponents.tourBookingsManager.failedToCreateBooking"));
      }
    } catch (error) {
      toast.error(t("toursComponents.tourBookingsManager.unexpectedError"));
    }
  };

  const handleDelete = async (id: string) => {
    const result = await deleteTourBooking(id);

    if (result.success) {
      toast.success(t("toursComponents.tourBookingsManager.bookingDeletedSuccess"));
      loadBookings();
    } else {
      toast.error(result.error || t("toursComponents.tourBookingsManager.failedToDeleteBooking"));
    }
  };

  const groupedBookings = bookings.reduce(
    (acc, booking) => {
      if (!acc[booking.type]) {
        acc[booking.type] = [];
      }
      acc[booking.type].push(booking);
      return acc;
    },
    {} as Record<string, TourBooking[]>
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t("toursComponents.tourBookingsManager.serviceBookings")}</CardTitle>
            <CardDescription>
              {t("toursComponents.tourBookingsManager.manageServices")}
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t("toursComponents.tourBookingsManager.addBooking")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("toursComponents.tourBookingsManager.addServiceBooking")}</DialogTitle>
                <DialogDescription>
                  {t("toursComponents.tourBookingsManager.bookServiceDescription")}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourBookingsManager.serviceType")}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("toursComponents.tourBookingsManager.selectType")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="transport">{t("toursComponents.tourBookingsManager.transport")}</SelectItem>
                            <SelectItem value="guide">{t("toursComponents.tourBookingsManager.guide")}</SelectItem>
                            <SelectItem value="attraction">
                              {t("toursComponents.tourBookingsManager.attractionEntry")}
                            </SelectItem>
                            <SelectItem value="meal">{t("toursComponents.tourBookingsManager.meal")}</SelectItem>
                            <SelectItem value="other">{t("toursComponents.tourBookingsManager.other")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="resourceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("toursComponents.tourBookingsManager.serviceName")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t("toursComponents.tourBookingsManager.serviceNamePlaceholder")}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("toursComponents.tourBookingsManager.date")}</FormLabel>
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
                          <FormLabel>{t("toursComponents.tourBookingsManager.start")}</FormLabel>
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
                          <FormLabel>{t("toursComponents.tourBookingsManager.end")}</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("toursComponents.tourBookingsManager.quantity")}</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              {...field}
                              onChange={(e) =>
                                field.onChange(parseInt(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricePerUnit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("toursComponents.tourBookingsManager.pricePerUnit")}</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              {...field}
                              onChange={(e) =>
                                field.onChange(parseFloat(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      {t("toursComponents.tourBookingsManager.cancel")}
                    </Button>
                    <Button type="submit">{t("toursComponents.tourBookingsManager.createBooking")}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center text-muted-foreground py-8">
            {t("toursComponents.tourBookingsManager.loadingBookings")}
          </p>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg font-medium mb-2">{t("toursComponents.tourBookingsManager.noBookingsYet")}</p>
            <p className="text-sm">
              {t("toursComponents.tourBookingsManager.addServicesDescription")}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedBookings).map(([type, typeBookings]) => (
              <div key={type}>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <span>{typeIcons[type as keyof typeof typeIcons]}</span>
                  {type.toUpperCase()} ({typeBookings.length})
                </h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("toursComponents.tourBookingsManager.service")}</TableHead>
                        <TableHead>{t("toursComponents.tourBookingsManager.dateTime")}</TableHead>
                        <TableHead>{t("toursComponents.tourBookingsManager.qty")}</TableHead>
                        <TableHead>{t("toursComponents.tourBookingsManager.price")}</TableHead>
                        <TableHead>{t("toursComponents.tourBookingsManager.total")}</TableHead>
                        <TableHead>{t("toursComponents.tourBookingsManager.status")}</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {typeBookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">
                            {booking.resourceName}
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(booking.date).toLocaleDateString()}
                            <br />
                            {booking.startTime} - {booking.endTime}
                          </TableCell>
                          <TableCell>{booking.quantity}</TableCell>
                          <TableCell>${booking.pricePerUnit}</TableCell>
                          <TableCell className="font-medium">
                            ${booking.totalPrice}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                statusColors[
                                  booking.status as keyof typeof statusColors
                                ]
                              }
                            >
                              {t(`toursComponents.tourBookingsManager.${booking.status}`)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(booking.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}