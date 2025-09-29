import { Suspense } from "react";
import { Plus, Calendar } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingsTable } from "@/components/bookings/bookings-table";
import { getBookings } from "@/app/actions/bookings.actions";

async function BookingsData() {
  const result = await getBookings();

  if (!result.success || !result.data) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Failed to load bookings
          </p>
        </CardContent>
      </Card>
    );
  }

  return <BookingsTable data={result.data} />;
}

function BookingsTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-[250px]" />
        <Skeleton className="h-10 w-[180px]" />
        <Skeleton className="h-10 w-[180px]" />
      </div>
      <div className="rounded-md border">
        <div className="p-4">
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bookings</h1>
          <p className="text-muted-foreground">
            Manage hotel bookings and reservations
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/bookings/calendar">
              <Calendar className="mr-2 h-4 w-4" />
              Calendar View
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/bookings/new">
              <Plus className="mr-2 h-4 w-4" />
              New Booking
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Bookings</CardTitle>
          <CardDescription>
            View and manage all your hotel bookings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<BookingsTableSkeleton />}>
            <BookingsData />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
