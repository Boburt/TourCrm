"use client";

import * as React from "react";
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import { useRouter } from "next/navigation";
import "react-big-calendar/lib/css/react-big-calendar.css";

import type { Booking, BookingStatus } from "@/lib/schemas/booking.schema";
import { Badge } from "@/components/ui/badge";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface BookingEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: Booking;
}

const statusColors: Record<BookingStatus, string> = {
  pending: "bg-yellow-500",
  confirmed: "bg-blue-500",
  checked_in: "bg-green-500",
  checked_out: "bg-gray-500",
  cancelled: "bg-red-500",
  no_show: "bg-orange-500",
};

interface BookingsCalendarProps {
  bookings: Booking[];
}

export function BookingsCalendar({ bookings }: BookingsCalendarProps) {
  const t = useTranslations();
  const router = useRouter();
  const [view, setView] = React.useState<View>("month");
  const [date, setDate] = React.useState(new Date());
  const [selectedBooking, setSelectedBooking] = React.useState<Booking | null>(
    null
  );

  const events: BookingEvent[] = React.useMemo(() => {
    return bookings.map((booking) => ({
      id: booking.id,
      title: `${booking.bookingNumber} - ${booking.status}`,
      start: new Date(booking.checkInDate),
      end: new Date(booking.checkOutDate),
      resource: booking,
    }));
  }, [bookings]);

  const eventStyleGetter = (event: BookingEvent) => {
    const status = event.resource.status;
    return {
      className: cn(
        "px-2 py-1 rounded text-white text-xs",
        statusColors[status]
      ),
    };
  };

  const handleSelectEvent = (event: BookingEvent) => {
    setSelectedBooking(event.resource);
  };

  const handleNavigate = (newDate: Date) => {
    setDate(newDate);
  };

  const handleViewChange = (newView: View) => {
    setView(newView);
  };

  return (
    <>
      <div className="bookings-calendar-wrapper rounded-md border bg-card">
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 700 }}
          view={view}
          date={date}
          onNavigate={handleNavigate}
          onView={handleViewChange}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventStyleGetter}
          popup
          views={["month", "week", "day", "agenda"]}
          className="p-4"
        />
      </div>

      <Dialog
        open={!!selectedBooking}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {t("bookings.bookingDetails")} - {selectedBooking?.bookingNumber}
            </DialogTitle>
            <DialogDescription>{t("bookings.viewBookingInfo")}</DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{t("bookings.statusLabel")}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-white",
                    statusColors[selectedBooking.status]
                  )}
                >
                  {selectedBooking.status.replace("_", " ").toUpperCase()}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">{t("bookings.checkIn")}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(selectedBooking.checkInDate), "PPP")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t("bookings.checkOut")}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(selectedBooking.checkOutDate), "PPP")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t("bookings.nights")}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.nights}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t("bookings.guests")}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.adults} {t("bookings.adults")}, {selectedBooking.children}{" "}
                    {t("bookings.children")}, {selectedBooking.infants} {t("bookings.infants")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t("bookings.totalPrice")}</p>
                  <p className="text-sm text-muted-foreground">
                    ${selectedBooking.totalPrice.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t("bookings.paymentStatus")}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.paymentStatus.toUpperCase()}
                  </p>
                </div>
              </div>
              {selectedBooking.specialRequests && (
                <div>
                  <p className="text-sm font-medium">{t("bookings.specialRequests")}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.specialRequests}
                  </p>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    router.push(`/dashboard/bookings/${selectedBooking.id}`)
                  }
                >
                  {t("bookings.viewFullDetails")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push(
                      `/dashboard/bookings/${selectedBooking.id}/edit`
                    )
                  }
                >
                  {t("bookings.editBooking")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .bookings-calendar-wrapper {
          font-family: inherit;
        }
        .rbc-calendar {
          font-family: inherit;
        }
        .rbc-header {
          padding: 12px 8px;
          font-weight: 600;
          border-bottom: 2px solid hsl(var(--border));
          background: hsl(var(--muted));
        }
        .rbc-today {
          background-color: hsl(var(--accent) / 0.1);
        }
        .rbc-off-range-bg {
          background: hsl(var(--muted) / 0.3);
        }
        .rbc-date-cell {
          padding: 8px;
        }
        .rbc-event {
          padding: 4px 8px;
          border-radius: 4px;
          border: none;
          font-size: 12px;
        }
        .rbc-event-label {
          font-size: 11px;
        }
        .rbc-toolbar {
          padding: 16px;
          gap: 12px;
          flex-wrap: wrap;
        }
        .rbc-toolbar button {
          padding: 8px 16px;
          border-radius: 6px;
          border: 1px solid hsl(var(--border));
          background: hsl(var(--background));
          color: hsl(var(--foreground));
          font-weight: 500;
          transition: all 0.2s;
        }
        .rbc-toolbar button:hover {
          background: hsl(var(--accent));
        }
        .rbc-toolbar button.rbc-active {
          background: hsl(var(--primary));
          color: hsl(var(--primary-foreground));
          border-color: hsl(var(--primary));
        }
        .rbc-month-view {
          border: 1px solid hsl(var(--border));
          border-radius: 8px;
          overflow: hidden;
        }
        .rbc-day-bg,
        .rbc-month-row {
          border-color: hsl(var(--border));
        }
        .rbc-time-view {
          border: 1px solid hsl(var(--border));
          border-radius: 8px;
        }
        .rbc-time-header {
          border-bottom: 2px solid hsl(var(--border));
        }
        .rbc-time-content {
          border-top: 2px solid hsl(var(--border));
        }
        .rbc-agenda-view {
          border: 1px solid hsl(var(--border));
          border-radius: 8px;
        }
        .rbc-agenda-table {
          border-spacing: 0;
        }
        .rbc-agenda-date-cell,
        .rbc-agenda-time-cell,
        .rbc-agenda-event-cell {
          padding: 12px;
          border-bottom: 1px solid hsl(var(--border));
        }
      `}</style>
    </>
  );
}
