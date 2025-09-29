"use client";

import * as React from "react";

import { InspectionForm } from "@/components/representatives/inspection-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRepresentatives } from "@/app/actions/representatives.actions";
import { getHotels } from "@/app/actions/hotels.actions";
import type { Representative } from "@/lib/schemas/representative.schema";
import type { Hotel, Room } from "@/lib/schemas/hotel.schema";

export default function NewInspectionPage() {
  const [representatives, setRepresentatives] = React.useState<
    Representative[]
  >([]);
  const [hotels, setHotels] = React.useState<Hotel[]>([]);
  const [rooms, setRooms] = React.useState<Room[]>([]);

  const [selectedRepId, setSelectedRepId] = React.useState<string>("");
  const [selectedHotelId, setSelectedHotelId] = React.useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = React.useState<string>("");

  React.useEffect(() => {
    const loadData = async () => {
      const [repsResult, hotelsResult] = await Promise.all([
        getRepresentatives(),
        getHotels(),
      ]);

      if (repsResult.success) {
        setRepresentatives(repsResult.data);
      }

      if (hotelsResult.success) {
        setHotels(hotelsResult.data);
      }
    };

    loadData();
  }, []);

  React.useEffect(() => {
    if (selectedHotelId && hotels.length > 0) {
      const hotel = hotels.find((h) => h.id === selectedHotelId);
      setRooms([]);
    }
  }, [selectedHotelId, hotels]);

  const canShowForm = selectedRepId && selectedHotelId && selectedRoomId;

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:p-6">
            <div className="flex flex-col gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  New Inspection
                </h1>
                <p className="text-muted-foreground">
                  Create a new hotel room inspection
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Select Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Representative *
                      </label>
                      <Select
                        value={selectedRepId}
                        onValueChange={setSelectedRepId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select representative" />
                        </SelectTrigger>
                        <SelectContent>
                          {representatives.map((rep) => (
                            <SelectItem key={rep.id} value={rep.id}>
                              {rep.firstName} {rep.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Hotel *</label>
                      <Select
                        value={selectedHotelId}
                        onValueChange={setSelectedHotelId}
                        disabled={!selectedRepId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select hotel" />
                        </SelectTrigger>
                        <SelectContent>
                          {hotels.map((hotel) => (
                            <SelectItem key={hotel.id} value={hotel.id}>
                              {hotel.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Room ID (Mock) *
                      </label>
                      <Select
                        value={selectedRoomId}
                        onValueChange={setSelectedRoomId}
                        disabled={!selectedHotelId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select room" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mock-room-1">Room 101</SelectItem>
                          <SelectItem value="mock-room-2">Room 102</SelectItem>
                          <SelectItem value="mock-room-3">Room 201</SelectItem>
                          <SelectItem value="mock-room-4">Room 202</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {canShowForm ? (
                <InspectionForm
                  representativeId={selectedRepId}
                  hotelId={selectedHotelId}
                  roomId={selectedRoomId}
                />
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    Please select a representative, hotel, and room to continue
                  </CardContent>
                </Card>
              )}
            </div>
    </div>
  );
}
