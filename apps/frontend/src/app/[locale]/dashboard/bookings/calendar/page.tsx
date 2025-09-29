import { Suspense } from "react";
import { ArrowLeft, List } from "lucide-react";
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
import { BookingsCalendar } from "@/components/bookings/bookings-calendar";
import { getBookings } from "@/app/actions/bookings.actions";

async function BookingsCalendarData() {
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

  return <BookingsCalendar bookings={result.data} />;
}

function BookingsCalendarSkeleton() {
  return (
    <div className="rounded-md border">
      <Skeleton className="h-[700px] w-full" />
    </div>
  );
}

export default function BookingsCalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/bookings">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Bookings Calendar
            </h1>
            <p className="text-muted-foreground">
              View all bookings in calendar format
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/bookings">
            <List className="mr-2 h-4 w-4" />
            List View
          </Link>
        </Button>
      </div>

      <Suspense fallback={<BookingsCalendarSkeleton />}>
        <BookingsCalendarData />
      </Suspense>
    </div>
  );
}
