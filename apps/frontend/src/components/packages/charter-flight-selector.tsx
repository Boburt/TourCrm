"use client";

import { useState, useEffect } from "react";
import { Plus, X, Plane, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PackageFlightBooking } from "@/lib/schemas/package.schema";
import type { Flight } from "@/lib/schemas/flight.schema";
import { getAvailableFlights } from "@/app/actions/flights.actions";

interface CharterFlightSelectorProps {
  charterFlights: PackageFlightBooking[];
  onCharterFlightsChange: (flights: PackageFlightBooking[]) => void;
}

export function CharterFlightSelector({
  charterFlights,
  onCharterFlightsChange,
}: CharterFlightSelectorProps) {
  const [availableFlights, setAvailableFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [seatsToBook, setSeatsToBook] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAvailableFlights();
  }, []);

  const loadAvailableFlights = async () => {
    setIsLoading(true);
    const result = await getAvailableFlights();
    if (result.success) {
      setAvailableFlights(result.data);
    }
    setIsLoading(false);
  };

  const handleSelectFlight = (flightId: string) => {
    const flight = availableFlights.find((f) => f.id === flightId);
    setSelectedFlight(flight || null);
    setSeatsToBook(1);
  };

  const handleAddFlightBooking = () => {
    if (!selectedFlight) return;

    const newBooking: PackageFlightBooking = {
      id: crypto.randomUUID(),
      flightId: selectedFlight.id,
      seatsBooked: seatsToBook,
      pricePerSeat: selectedFlight.pricePerSeat,
      totalPrice: selectedFlight.pricePerSeat * seatsToBook,
      bookingDate: new Date(),
    };

    onCharterFlightsChange([...charterFlights, newBooking]);
    setSelectedFlight(null);
    setSeatsToBook(1);
    setIsDialogOpen(false);
  };

  const removeFlightBooking = (id: string) => {
    onCharterFlightsChange(charterFlights.filter((f) => f.id !== id));
  };

  const getFlightDetails = (flightId: string): Flight | undefined => {
    return availableFlights.find((f) => f.id === flightId);
  };

  return (
    <div className="space-y-4">
      {charterFlights.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
          <Plane className="mx-auto h-12 w-12 mb-2 opacity-50" />
          <p className="mb-4">No charter flights added yet</p>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Charter Flight
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Select Charter Flight</DialogTitle>
                <DialogDescription>
                  Choose an available charter flight and book seats
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Available Charter Flights</Label>
                  <Select
                    value={selectedFlight?.id}
                    onValueChange={handleSelectFlight}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a flight" />
                    </SelectTrigger>
                    <SelectContent>
                      <ScrollArea className="h-[300px]">
                        {isLoading ? (
                          <div className="p-4 text-center text-muted-foreground">
                            Loading flights...
                          </div>
                        ) : availableFlights.length === 0 ? (
                          <div className="p-4 text-center text-muted-foreground">
                            No available flights
                          </div>
                        ) : (
                          availableFlights.map((flight) => (
                            <SelectItem key={flight.id} value={flight.id}>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {flight.flightNumber}
                                </span>
                                <span className="text-muted-foreground">
                                  {flight.origin} → {flight.destination}
                                </span>
                                <Badge variant="outline" className="ml-2">
                                  {flight.availableSeats} seats
                                </Badge>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                </div>

                {selectedFlight && (
                  <>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium">Airline</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.airline}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Aircraft</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.aircraft}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Schedule</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.frequency}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Time</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.departureTime} -{" "}
                              {selectedFlight.arrivalTime}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Available Seats</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.availableSeats} /{" "}
                              {selectedFlight.totalSeats}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Price per Seat</p>
                            <p className="text-muted-foreground">
                              ${selectedFlight.pricePerSeat}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div>
                      <Label>Number of Seats to Book</Label>
                      <div className="flex items-center gap-4 mt-2">
                        <Input
                          type="number"
                          min={1}
                          max={selectedFlight.availableSeats}
                          value={seatsToBook}
                          onChange={(e) =>
                            setSeatsToBook(parseInt(e.target.value) || 1)
                          }
                          className="w-32"
                        />
                        <div className="text-sm text-muted-foreground">
                          Total: ${selectedFlight.pricePerSeat * seatsToBook}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleAddFlightBooking}>
                        Book Flight
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      ) : (
        <>
          {charterFlights.map((booking) => {
            const flight = getFlightDetails(booking.flightId);
            if (!flight) return null;

            return (
              <Card key={booking.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Plane className="h-5 w-5" />
                        {flight.airline} {flight.flightNumber}
                        <Badge variant="secondary">
                          {booking.seatsBooked} seats
                        </Badge>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {flight.origin} → {flight.destination}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFlightBooking(booking.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>Schedule</span>
                      </div>
                      <p className="font-medium">{flight.frequency}</p>
                      <p className="text-muted-foreground text-xs">
                        {flight.departureTime} - {flight.arrivalTime}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>Seats Booked</span>
                      </div>
                      <p className="font-medium">{booking.seatsBooked}</p>
                      <p className="text-muted-foreground text-xs">
                        ${booking.pricePerSeat} per seat
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Cost</p>
                      <p className="text-lg font-semibold">
                        ${booking.totalPrice}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Another Charter Flight
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Select Charter Flight</DialogTitle>
                <DialogDescription>
                  Choose an available charter flight and book seats
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Available Charter Flights</Label>
                  <Select
                    value={selectedFlight?.id}
                    onValueChange={handleSelectFlight}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a flight" />
                    </SelectTrigger>
                    <SelectContent>
                      <ScrollArea className="h-[300px]">
                        {isLoading ? (
                          <div className="p-4 text-center text-muted-foreground">
                            Loading flights...
                          </div>
                        ) : availableFlights.length === 0 ? (
                          <div className="p-4 text-center text-muted-foreground">
                            No available flights
                          </div>
                        ) : (
                          availableFlights.map((flight) => (
                            <SelectItem key={flight.id} value={flight.id}>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {flight.flightNumber}
                                </span>
                                <span className="text-muted-foreground">
                                  {flight.origin} → {flight.destination}
                                </span>
                                <Badge variant="outline" className="ml-2">
                                  {flight.availableSeats} seats
                                </Badge>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                </div>

                {selectedFlight && (
                  <>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium">Airline</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.airline}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Aircraft</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.aircraft}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Schedule</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.frequency}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Time</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.departureTime} -{" "}
                              {selectedFlight.arrivalTime}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Available Seats</p>
                            <p className="text-muted-foreground">
                              {selectedFlight.availableSeats} /{" "}
                              {selectedFlight.totalSeats}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">Price per Seat</p>
                            <p className="text-muted-foreground">
                              ${selectedFlight.pricePerSeat}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div>
                      <Label>Number of Seats to Book</Label>
                      <div className="flex items-center gap-4 mt-2">
                        <Input
                          type="number"
                          min={1}
                          max={selectedFlight.availableSeats}
                          value={seatsToBook}
                          onChange={(e) =>
                            setSeatsToBook(parseInt(e.target.value) || 1)
                          }
                          className="w-32"
                        />
                        <div className="text-sm text-muted-foreground">
                          Total: ${selectedFlight.pricePerSeat * seatsToBook}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleAddFlightBooking}>
                        Book Flight
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}