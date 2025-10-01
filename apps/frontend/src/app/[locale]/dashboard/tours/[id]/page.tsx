"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Clock,
  DollarSign,
  Edit,
  Trash2,
  Download,
  User,
  Phone,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTourById, deleteTour } from "@/app/actions/tours.actions";
import { getGuideById } from "@/app/actions/guides.actions";
import type { Tour, TourStatus } from "@/lib/schemas/tour.schema";
import type { Guide } from "@/lib/schemas/guide.schema";
import { exportGuestListToPDF } from "@/lib/pdf-export";
import { TourBookingsManager } from "@/components/tours/tour-bookings-manager";

const statusColors: Record<TourStatus, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function TourDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [tour, setTour] = React.useState<Tour | null>(null);
  const [guide, setGuide] = React.useState<Guide | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadTour = async () => {
      setIsLoading(true);
      const result = await getTourById(params.id as string);
      if (result.success && result.data) {
        setTour(result.data);
        const guideResult = await getGuideById(result.data.guideId);
        if (guideResult.success && guideResult.data) {
          setGuide(guideResult.data);
        }
      } else {
        toast.error("Tour not found");
        router.push("/dashboard/tours");
      }
      setIsLoading(false);
    };

    loadTour();
  }, [params.id, router]);

  const handleDelete = async () => {
    if (!tour) return;

    if (!confirm(`Are you sure you want to delete tour "${tour.name}"?`)) {
      return;
    }

    const result = await deleteTour(tour.id);

    if (result.success) {
      toast.success("Tour deleted successfully");
      router.push("/dashboard/tours");
    } else {
      toast.error(result.error || "Failed to delete tour");
    }
  };

  const handleExportPDF = () => {
    if (!tour) return;
    try {
      exportGuestListToPDF(tour, guide);
      toast.success("Guest list exported to PDF successfully");
    } catch (error) {
      toast.error("Failed to export PDF");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-muted-foreground">Loading tour...</div>
      </div>
    );
  }

  if (!tour) {
    return null;
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-6 p-4 md:p-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/dashboard/tours")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold tracking-tight">
                  {tour.name}
                </h1>
                <p className="text-muted-foreground">Tour Details</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportPDF}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Guest List
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push(`/dashboard/tours/${tour.id}/edit`)
                  }
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Tour Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Date</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(tour.date), "MMMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Time</p>
                      <p className="text-sm text-muted-foreground">
                        {tour.startTime} - {tour.endTime} ({tour.duration}h)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Meeting Point</p>
                      <p className="text-sm text-muted-foreground">
                        {tour.meetingPoint}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Participants</p>
                      <p className="text-sm text-muted-foreground">
                        {tour.participants.length} / {tour.maxParticipants}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Price</p>
                      <p className="text-sm text-muted-foreground">
                        ${tour.pricePerPerson} per person
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-5 w-5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Status</p>
                      <Badge
                        variant="outline"
                        className={statusColors[tour.status]}
                      >
                        {tour.status.replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Guide Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {guide ? (
                    <>
                      <div className="flex items-center gap-4">
                        <User className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Name</p>
                          <p className="text-sm text-muted-foreground">
                            {guide.firstName} {guide.lastName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Phone className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Phone</p>
                          <p className="text-sm text-muted-foreground">
                            {guide.phone}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-5 w-5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Languages</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {guide.languages.map((lang) => (
                              <Badge key={lang} variant="outline">
                                {lang.toUpperCase()}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-5 w-5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Experience</p>
                          <p className="text-sm text-muted-foreground">
                            {guide.experience} years ({guide.totalTours} tours)
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Guide information not available
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {tour.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {tour.description}
                  </p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Guest List</CardTitle>
                <CardDescription>
                  List of participants registered for this tour
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tour.participants.length > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Special Requirements</TableHead>
                          <TableHead className="text-center">
                            Attended
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tour.participants.map((participant) => (
                          <TableRow key={participant.id}>
                            <TableCell className="font-medium">
                              {participant.name}
                            </TableCell>
                            <TableCell>
                              {participant.phone || (
                                <span className="text-muted-foreground">
                                  N/A
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              {participant.specialRequirements ? (
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-orange-500" />
                                  <span className="text-sm">
                                    {participant.specialRequirements}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">
                                  None
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge
                                variant={
                                  participant.attended ? "default" : "secondary"
                                }
                              >
                                {participant.attended ? "Yes" : "No"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Users className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No participants yet</p>
                    <p className="text-sm text-muted-foreground">
                      Participants will appear here once they register for this
                      tour
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {tour.route.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tour Route</CardTitle>
                  <CardDescription>
                    Points of interest on this tour
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tour.route.map((point, index) => (
                      <div key={point.id} className="flex gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{point.name}</p>
                          {point.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {point.description}
                            </p>
                          )}
                          <p className="text-sm text-muted-foreground mt-1">
                            Duration: {point.duration} minutes
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <TourBookingsManager tourId={tour.id} />
    </div>
  );
}
