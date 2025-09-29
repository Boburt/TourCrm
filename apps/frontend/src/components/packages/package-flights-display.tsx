"use client";

import { useEffect, useState } from "react";
import { Plane, Calendar, Users, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { PackageFlightBooking } from "@/lib/schemas/package.schema";
import type { Flight } from "@/lib/schemas/flight.schema";
import { getFlightById } from "@/app/actions/flights.actions";

interface PackageFlightsDisplayProps {
  charterFlights: PackageFlightBooking[];
}

export function PackageFlightsDisplay({
  charterFlights,
}: PackageFlightsDisplayProps) {
  const [flightDetails, setFlightDetails] = useState<
    Array<{ booking: PackageFlightBooking; flight: Flight | null }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFlightDetails();
  }, [charterFlights]);

  const loadFlightDetails = async () => {
    setIsLoading(true);
    const details = await Promise.all(
      charterFlights.map(async (booking) => {
        const result = await getFlightById(booking.flightId);
        return {
          booking,
          flight: result.success && result.data ? result.data : null,
        };
      })
    );
    setFlightDetails(details);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (charterFlights.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
        <Plane className="mx-auto h-12 w-12 mb-2 opacity-50" />
        <p>No charter flights included in this package</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {flightDetails.map(({ booking, flight }) => {
        if (!flight) return null;

        return (
          <Card key={booking.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plane className="h-5 w-5" />
                    {flight.airline} {flight.flightNumber}
                    <Badge variant="secondary">{booking.seatsBooked} seats</Badge>
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {flight.origin} → {flight.destination}
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  ${booking.totalPrice}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="font-medium text-muted-foreground mb-1">Aircraft</p>
                  <p className="font-medium">{flight.aircraft}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground mb-1">
                    <Calendar className="h-3 w-3" />
                    <span className="font-medium">Schedule</span>
                  </div>
                  <p className="font-medium">{flight.frequency}</p>
                  <p className="text-xs text-muted-foreground">
                    {flight.departureTime} - {flight.arrivalTime}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground mb-1">
                    <Users className="h-3 w-3" />
                    <span className="font-medium">Seats</span>
                  </div>
                  <p className="font-medium">{booking.seatsBooked} booked</p>
                  <p className="text-xs text-muted-foreground">
                    ${booking.pricePerSeat} per seat
                  </p>
                </div>
                <div>
                  <p className="font-medium text-muted-foreground mb-1">Flight Days</p>
                  <div className="flex flex-wrap gap-1">
                    {flight.flightDays.map((day) => (
                      <Badge key={day} variant="outline" className="text-xs">
                        {day.slice(0, 3)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {booking.passengers && booking.passengers.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <p className="font-medium text-sm mb-2">Passengers</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {booking.passengers.map((passenger, index) => (
                      <div
                        key={index}
                        className="text-sm bg-muted/50 rounded p-2"
                      >
                        <p className="font-medium">{passenger.name}</p>
                        {passenger.passportNumber && (
                          <p className="text-xs text-muted-foreground">
                            Passport: {passenger.passportNumber}
                          </p>
                        )}
                        {passenger.age && (
                          <p className="text-xs text-muted-foreground">
                            Age: {passenger.age}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {booking.notes && (
                <div className="mt-4 pt-4 border-t">
                  <p className="font-medium text-sm mb-1">Notes</p>
                  <p className="text-sm text-muted-foreground">{booking.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}

      <div className="p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Total Charter Flights Cost</p>
            <p className="text-sm text-muted-foreground">
              {charterFlights.reduce((sum, b) => sum + b.seatsBooked, 0)} total
              seats booked
            </p>
          </div>
          <p className="text-2xl font-bold">
            ${charterFlights.reduce((sum, b) => sum + b.totalPrice, 0)}
          </p>
        </div>
      </div>
    </div>
  );
}