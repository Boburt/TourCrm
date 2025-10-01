"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus, X, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
// Using a custom type for package flights (different from the main Flight schema)
export type PackageFlight = {
  id: string;
  flightNumber: string;
  airline: string;
  departureAirport: string;
  arrivalAirport: string;
  departureCity: string;
  arrivalCity: string;
  departureDate: Date;
  departureTime: string;
  arrivalDate: Date;
  arrivalTime: string;
  duration: string;
  flightClass: string;
  price: number;
  baggage: string;
  notes?: string;
};
import { useTypedTranslations } from "@/lib/i18n";

interface FlightInputFormProps {
  flights: PackageFlight[];
  onFlightsChange: (flights: PackageFlight[]) => void;
}

const flightFormSchema = z.object({
  flightNumber: z.string().min(1, "Flight number is required"),
  airline: z.string().min(1, "Airline is required"),
  departureAirport: z.string().min(3, "Airport code is required"),
  arrivalAirport: z.string().min(3, "Airport code is required"),
  departureCity: z.string().min(1, "Departure city is required"),
  arrivalCity: z.string().min(1, "Arrival city is required"),
  departureDate: z.string(),
  departureTime: z.string(),
  arrivalDate: z.string(),
  arrivalTime: z.string(),
  flightClass: z.enum(["economy", "premium_economy", "business", "first_class"]),
  price: z.number().min(0, "Price must be positive"),
  baggage: z.string().optional(),
  notes: z.string().optional(),
});

export function FlightInputForm({
  flights,
  onFlightsChange,
}: FlightInputFormProps) {
  const [isAddingFlight, setIsAddingFlight] = useState(false);
  const packagesT = useTypedTranslations('packages');
  const commonT = useTypedTranslations('common');

  const form = useForm<z.infer<typeof flightFormSchema>>({
    resolver: zodResolver(flightFormSchema),
    defaultValues: {
      flightNumber: "",
      airline: "",
      departureAirport: "",
      arrivalAirport: "",
      departureCity: "",
      arrivalCity: "",
      departureDate: new Date().toISOString().split("T")[0],
      departureTime: "10:00",
      arrivalDate: new Date().toISOString().split("T")[0],
      arrivalTime: "14:00",
      flightClass: "economy",
      price: 0,
      baggage: "20kg checked + 7kg cabin",
      notes: "",
    },
  });

  const calculateDuration = (
    depDate: string,
    depTime: string,
    arrDate: string,
    arrTime: string
  ): number => {
    const departure = new Date(`${depDate}T${depTime}`);
    const arrival = new Date(`${arrDate}T${arrTime}`);
    return Math.round((arrival.getTime() - departure.getTime()) / (1000 * 60 * 60));
  };

  const handleAddFlight = () => {
    const values = form.getValues();
    const duration = calculateDuration(
      values.departureDate,
      values.departureTime,
      values.arrivalDate,
      values.arrivalTime
    );

    const newFlight: PackageFlight = {
      id: crypto.randomUUID(),
      flightNumber: values.flightNumber,
      airline: values.airline,
      departureAirport: values.departureAirport,
      arrivalAirport: values.arrivalAirport,
      departureCity: values.departureCity,
      arrivalCity: values.arrivalCity,
      departureDate: new Date(values.departureDate),
      departureTime: values.departureTime,
      arrivalDate: new Date(values.arrivalDate),
      arrivalTime: values.arrivalTime,
      duration: `${duration}h`,
      flightClass: values.flightClass,
      price: values.price,
      baggage: values.baggage || "",
      notes: values.notes,
    };

    onFlightsChange([...flights, newFlight]);
    form.reset();
    setIsAddingFlight(false);
  };

  const removeFlight = (id: string) => {
    onFlightsChange(flights.filter((f) => f.id !== id));
  };

  const getFlightClassLabel = (flightClass: string) => {
    const labels: Record<string, string> = {
      economy: packagesT('economy'),
      premium_economy: packagesT('premiumEconomy'),
      business: packagesT('business'),
      first_class: packagesT('firstClass'),
    };
    return labels[flightClass] || flightClass;
  };

  return (
    <div className="space-y-4">
      {flights.length === 0 && !isAddingFlight ? (
        <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
          <Plane className="mx-auto h-12 w-12 mb-2 opacity-50" />
          <p className="mb-4">{packagesT('noFlightsAddedYet')}</p>
          <Button onClick={() => setIsAddingFlight(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {packagesT('addFlight')}
          </Button>
        </div>
      ) : (
        <>
          {flights.map((flight) => (
            <Card key={flight.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {flight.airline} {flight.flightNumber}
                      <Badge variant="secondary">
                        {getFlightClassLabel(flight.flightClass)}
                      </Badge>
                    </CardTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFlight(flight.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">{packagesT('departure')}</p>
                    <p className="text-muted-foreground">
                      {flight.departureCity} ({flight.departureAirport})
                    </p>
                    <p className="text-muted-foreground">
                      {new Date(flight.departureDate).toLocaleDateString()} {packagesT('at')}{" "}
                      {flight.departureTime}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">{packagesT('arrival')}</p>
                    <p className="text-muted-foreground">
                      {flight.arrivalCity} ({flight.arrivalAirport})
                    </p>
                    <p className="text-muted-foreground">
                      {new Date(flight.arrivalDate).toLocaleDateString()} {packagesT('at')}{" "}
                      {flight.arrivalTime}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">{packagesT('duration')}</p>
                    <p className="text-muted-foreground">{flight.duration}{packagesT('durationHours')}</p>
                  </div>
                  <div>
                    <p className="font-medium">{packagesT('price')}</p>
                    <p className="text-muted-foreground">${flight.price}</p>
                  </div>
                  {flight.baggage && (
                    <div className="col-span-2">
                      <p className="font-medium">{packagesT('baggage')}</p>
                      <p className="text-muted-foreground">{flight.baggage}</p>
                    </div>
                  )}
                  {flight.notes && (
                    <div className="col-span-2">
                      <p className="font-medium">{packagesT('notes')}</p>
                      <p className="text-muted-foreground">{flight.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {isAddingFlight ? (
            <Card>
              <CardHeader>
                <CardTitle>{packagesT('addNewFlight')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="flightNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Flight Number</FormLabel>
                            <FormControl>
                              <Input placeholder="HY123" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="airline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Airline</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Uzbekistan Airways"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="departureCity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Departure City</FormLabel>
                            <FormControl>
                              <Input placeholder="Tashkent" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="departureAirport"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Departure Airport Code</FormLabel>
                            <FormControl>
                              <Input placeholder="TAS" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="arrivalCity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arrival City</FormLabel>
                            <FormControl>
                              <Input placeholder="Samarkand" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="arrivalAirport"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arrival Airport Code</FormLabel>
                            <FormControl>
                              <Input placeholder="SKD" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="departureDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Departure Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="departureTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Departure Time</FormLabel>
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
                        name="arrivalDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arrival Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="arrivalTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arrival Time</FormLabel>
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
                        name="flightClass"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Flight Class</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="economy">Economy</SelectItem>
                                <SelectItem value="premium_economy">
                                  Premium Economy
                                </SelectItem>
                                <SelectItem value="business">Business</SelectItem>
                                <SelectItem value="first_class">
                                  First Class
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(parseFloat(e.target.value) || 0)
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="baggage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Baggage Allowance</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="20kg checked + 7kg cabin"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes (optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Additional information..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  <div className="flex gap-2">
                    <Button type="button" onClick={handleAddFlight}>
                      {packagesT('addFlight')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsAddingFlight(false);
                        form.reset();
                      }}
                    >
                      {packagesT('cancel')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Button
              variant="outline"
              onClick={() => setIsAddingFlight(true)}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              {packagesT('addAnotherFlight')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}