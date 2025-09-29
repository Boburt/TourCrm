import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingWizard } from "@/components/bookings/booking-wizard";
import { getClients } from "@/app/actions/clients.actions";
import { getHotels, getRooms } from "@/app/actions/hotels.actions";

async function BookingWizardData() {
  const [clientsResult, hotelsResult, roomsResult] = await Promise.all([
    getClients(),
    getHotels(),
    getRooms(),
  ]);

  if (
    !clientsResult.success ||
    !hotelsResult.success ||
    !roomsResult.success ||
    !clientsResult.data ||
    !hotelsResult.data ||
    !roomsResult.data
  ) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Failed to load required data. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <BookingWizard
      clients={clientsResult.data}
      hotels={hotelsResult.data}
      rooms={roomsResult.data}
    />
  );
}

function BookingWizardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-24 w-full" />
      <Card>
        <CardContent className="pt-6">
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewBookingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/bookings">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Booking</h1>
          <p className="text-muted-foreground">
            Create a new booking for a client
          </p>
        </div>
      </div>

      <Suspense fallback={<BookingWizardSkeleton />}>
        <BookingWizardData />
      </Suspense>
    </div>
  );
}
