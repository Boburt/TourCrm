"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Star,
  DoorOpen,
  Clock,
  ChevronLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RoomsTable } from "@/components/hotels/rooms-table";
import { RoomAvailabilityCalendar } from "@/components/hotels/room-availability-calendar";
import { getHotelById, getRoomsByHotel } from "@/app/actions/hotels.actions";
import type { Hotel, Room } from "@/lib/schemas/hotel.schema";

export default function HotelDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const hotelId = params.id as string;

  const [hotel, setHotel] = React.useState<Hotel | null>(null);
  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const loadHotelData = React.useCallback(async () => {
    setIsLoading(true);
    const [hotelResult, roomsResult] = await Promise.all([
      getHotelById(hotelId),
      getRoomsByHotel(hotelId),
    ]);

    if (hotelResult.success && hotelResult.data) {
      setHotel(hotelResult.data);
    }

    if (roomsResult.success && roomsResult.data) {
      setRooms(roomsResult.data);
    }

    setIsLoading(false);
  }, [hotelId]);

  React.useEffect(() => {
    loadHotelData();
  }, [loadHotelData]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-muted-foreground">
          Loading hotel details...
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Hotel not found</h2>
          <p className="text-muted-foreground mt-2">
            The hotel you're looking for doesn't exist.
          </p>
          <Button
            className="mt-4"
            onClick={() => router.push("/dashboard/hotels")}
          >
            Back to Hotels
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:p-6">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push("/dashboard/hotels")}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold tracking-tight">
                  {hotel.name}
                </h1>
                <p className="text-muted-foreground">
                  {hotel.address.city}, {hotel.address.country}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {hotel.stars && (
                  <div className="flex items-center gap-1">
                    {Array.from({ length: hotel.stars }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                )}
                <Badge
                  variant={hotel.status === "active" ? "default" : "secondary"}
                  className="capitalize"
                >
                  {hotel.status.replace("_", " ")}
                </Badge>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Rooms
                  </CardTitle>
                  <DoorOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{hotel.totalRooms}</div>
                  <p className="text-xs text-muted-foreground">
                    {hotel.availableRooms} available
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Category
                  </CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold capitalize">
                    {hotel.category}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {hotel.rentalType.replace(/_/g, " ")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Check-in / Check-out
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{hotel.checkInTime}</div>
                  <p className="text-xs text-muted-foreground">
                    Check-out: {hotel.checkOutTime}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Amenities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {hotel.amenities.length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Available amenities
                  </p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="rooms">Rooms ({rooms.length})</TabsTrigger>
                <TabsTrigger value="availability">
                  Availability Calendar
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Hotel Information</CardTitle>
                      <CardDescription>
                        Basic details about the hotel
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {hotel.description && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">
                            Description
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {hotel.description}
                          </p>
                        </div>
                      )}

                      <Separator />

                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div className="text-sm">
                            <div>{hotel.address.street}</div>
                            <div>
                              {hotel.address.city}
                              {hotel.address.region &&
                                `, ${hotel.address.region}`}
                            </div>
                            <div>
                              {hotel.address.country}
                              {hotel.address.postalCode &&
                                ` ${hotel.address.postalCode}`}
                            </div>
                          </div>
                        </div>
                      </div>

                      {hotel.amenities.length > 0 && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="text-sm font-medium mb-2">
                              Amenities
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {hotel.amenities.map((amenity) => (
                                <Badge key={amenity} variant="secondary">
                                  {amenity.replace(/_/g, " ")}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Contact Information</CardTitle>
                      <CardDescription>How to reach this hotel</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{hotel.contact.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{hotel.contact.email}</span>
                        </div>
                        {hotel.contact.website && (
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <a
                              href={hotel.contact.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline"
                            >
                              {hotel.contact.website}
                            </a>
                          </div>
                        )}
                      </div>

                      {hotel.contact.manager && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="text-sm font-medium mb-1">
                              Manager
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {hotel.contact.manager}
                            </p>
                          </div>
                        </>
                      )}

                      {hotel.contact.emergencyPhone && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="text-sm font-medium mb-1">
                              Emergency Contact
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {hotel.contact.emergencyPhone}
                            </p>
                          </div>
                        </>
                      )}

                      {hotel.cancellationPolicy && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="text-sm font-medium mb-1">
                              Cancellation Policy
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {hotel.cancellationPolicy}
                            </p>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="rooms">
                <Card>
                  <CardHeader>
                    <CardTitle>Hotel Rooms</CardTitle>
                    <CardDescription>
                      Manage rooms and their availability
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {rooms.length > 0 ? (
                      <RoomsTable data={rooms} onRoomDeleted={loadHotelData} />
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No rooms available for this hotel
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="availability">
                <Card>
                  <CardHeader>
                    <CardTitle>Room Availability</CardTitle>
                    <CardDescription>
                      View and manage room rental periods and availability
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {rooms.length > 0 ? (
                      <RoomAvailabilityCalendar rooms={rooms} />
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No rooms available to show calendar
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
    </div>
  );
}
