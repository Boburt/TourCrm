"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Room, RentalPeriod } from "@/lib/schemas/hotel.schema";
import {
  format,
  isSameDay,
  isWithinInterval,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";

interface RoomAvailabilityCalendarProps {
  rooms: Room[];
}

export function RoomAvailabilityCalendar({
  rooms,
}: RoomAvailabilityCalendarProps) {
  const [selectedRoom, setSelectedRoom] = React.useState<Room | null>(
    rooms[0] || null
  );
  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    undefined
  );

  const getRentalPeriodForDate = (
    date: Date,
    room: Room
  ): RentalPeriod | null => {
    return (
      room.rentalPeriods.find((period) =>
        isWithinInterval(date, { start: period.startDate, end: period.endDate })
      ) || null
    );
  };

  const getAvailabilityForMonth = (room: Room) => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });

    return days.map((day) => {
      const rentalPeriod = getRentalPeriodForDate(day, room);
      return {
        date: day,
        isAvailable: !rentalPeriod,
        rentalPeriod,
      };
    });
  };

  const modifiers = React.useMemo(() => {
    if (!selectedRoom) return {};

    const reserved: Date[] = [];
    const confirmed: Date[] = [];
    const completed: Date[] = [];
    const cancelled: Date[] = [];

    selectedRoom.rentalPeriods.forEach((period) => {
      const days = eachDayOfInterval({
        start: period.startDate,
        end: period.endDate,
      });
      days.forEach((day) => {
        if (period.status === "reserved") reserved.push(day);
        else if (period.status === "confirmed") confirmed.push(day);
        else if (period.status === "completed") completed.push(day);
        else if (period.status === "cancelled") cancelled.push(day);
      });
    });

    return {
      reserved,
      confirmed,
      completed,
      cancelled,
    };
  }, [selectedRoom]);

  const modifiersStyles = {
    reserved: {
      backgroundColor: "hsl(var(--chart-1))",
      color: "white",
    },
    confirmed: {
      backgroundColor: "hsl(var(--chart-2))",
      color: "white",
    },
    completed: {
      backgroundColor: "hsl(var(--muted))",
      color: "hsl(var(--muted-foreground))",
    },
    cancelled: {
      backgroundColor: "hsl(var(--destructive))",
      color: "white",
      textDecoration: "line-through",
    },
  };

  const selectedDateRental =
    selectedDate && selectedRoom
      ? getRentalPeriodForDate(selectedDate, selectedRoom)
      : null;

  const handlePreviousMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1)
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select
            value={selectedRoom?.id}
            onValueChange={(value) => {
              const room = rooms.find((r) => r.id === value);
              setSelectedRoom(room || null);
            }}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Select a room" />
            </SelectTrigger>
            <SelectContent>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.id}>
                  Room {room.roomNumber} - {room.type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedRoom && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="capitalize">
                {selectedRoom.type}
              </Badge>
              <Badge
                variant={
                  selectedRoom.status === "available" ? "default" : "secondary"
                }
              >
                {selectedRoom.status}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePreviousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 min-w-[200px] justify-center">
            <CalendarIcon className="h-4 w-4" />
            <span className="font-medium">
              {format(currentMonth, "MMMM yyyy")}
            </span>
          </div>
          <Button variant="outline" size="icon" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Availability Calendar</CardTitle>
            <CardDescription>
              View rental periods and availability for the selected room
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            {selectedRoom ? (
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                month={currentMonth}
                onMonthChange={setCurrentMonth}
                modifiers={modifiers}
                modifiersStyles={modifiersStyles}
                className="rounded-md border"
              />
            ) : (
              <div className="text-center text-muted-foreground py-8">
                Select a room to view availability
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md"
                  style={{ backgroundColor: "hsl(var(--chart-1))" }}
                />
                <span className="text-sm">Reserved</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md"
                  style={{ backgroundColor: "hsl(var(--chart-2))" }}
                />
                <span className="text-sm">Confirmed</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md"
                  style={{ backgroundColor: "hsl(var(--muted))" }}
                />
                <span className="text-sm">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md"
                  style={{ backgroundColor: "hsl(var(--destructive))" }}
                />
                <span className="text-sm">Cancelled</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md border border-border" />
                <span className="text-sm">Available</span>
              </div>
            </CardContent>
          </Card>

          {selectedDate && selectedDateRental && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rental Details</CardTitle>
                <CardDescription>{format(selectedDate, "PPP")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Period
                  </div>
                  <div className="text-sm">
                    {format(selectedDateRental.startDate, "PP")} -{" "}
                    {format(selectedDateRental.endDate, "PP")}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Status
                  </div>
                  <Badge className="capitalize">
                    {selectedDateRental.status}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Price per Night
                  </div>
                  <div className="text-sm font-semibold">
                    ${selectedDateRental.pricePerNight.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Total Price
                  </div>
                  <div className="text-sm font-semibold">
                    ${selectedDateRental.totalPrice.toFixed(2)}
                  </div>
                </div>
                {selectedDateRental.notes && (
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">
                      Notes
                    </div>
                    <div className="text-sm">{selectedDateRental.notes}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {selectedDate && !selectedDateRental && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Selected Date</CardTitle>
                <CardDescription>{format(selectedDate, "PPP")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  This date is available for booking
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
