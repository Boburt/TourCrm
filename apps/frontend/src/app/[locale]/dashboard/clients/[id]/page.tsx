"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Edit,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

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
import { getClientById, deleteClient } from "@/app/actions/clients.actions";
import type { Client, ClientSegment } from "@/lib/schemas/client.schema";

const segmentColors: Record<ClientSegment, string> = {
  vip: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  regular: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  budget: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  corporate:
    "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  family: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
};

export default function ClientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [client, setClient] = React.useState<Client | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadClient = async () => {
      setIsLoading(true);
      const result = await getClientById(params.id as string);
      if (result.success && result.data) {
        setClient(result.data);
      } else {
        toast.error("Client not found");
        router.push("/dashboard/clients");
      }
      setIsLoading(false);
    };

    loadClient();
  }, [params.id, router]);

  const handleDelete = async () => {
    if (!client) return;

    if (
      !confirm(
        `Are you sure you want to delete ${client.firstName} ${client.lastName}?`
      )
    ) {
      return;
    }

    const result = await deleteClient(client.id);

    if (result.success) {
      toast.success("Client deleted successfully");
      router.push("/dashboard/clients");
    } else {
      toast.error(result.error || "Failed to delete client");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-muted-foreground">Loading client...</div>
      </div>
    );
  }

  if (!client) {
    return null;
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push("/dashboard/clients")}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    {client.firstName}{" "}
                    {client.middleName ? `${client.middleName} ` : ""}
                    {client.lastName}
                  </h1>
                  <p className="text-muted-foreground">Client Details</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push(`/dashboard/clients/${client.id}/edit`)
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

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>
                    Primary contact details for this client
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">
                        {client.email}
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">
                        {client.phone}
                      </p>
                    </div>
                  </div>
                  {client.address && (
                    <>
                      <Separator />
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Address</p>
                          <p className="text-sm text-muted-foreground">
                            {client.address}
                            {client.city && `, ${client.city}`}
                            {client.country && `, ${client.country}`}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Client Status</CardTitle>
                  <CardDescription>
                    Segment and account information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Segment</p>
                    <Badge
                      variant="outline"
                      className={segmentColors[client.segment]}
                    >
                      {client.segment.toUpperCase()}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Status</p>
                    <Badge
                      variant={
                        client.status === "active" ? "default" : "secondary"
                      }
                      className={
                        client.status === "blocked"
                          ? "bg-red-100 text-red-800"
                          : undefined
                      }
                    >
                      {client.status}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Source</p>
                    <Badge variant="outline">
                      {client.source.charAt(0).toUpperCase() +
                        client.source.slice(1)}
                    </Badge>
                  </div>
                  {client.tags && client.tags.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium mb-2">Tags</p>
                        <div className="flex flex-wrap gap-2">
                          {client.tags.map((tag) => (
                            <Badge key={tag} variant="secondary">
                              {tag}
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
                  <CardTitle>Booking Statistics</CardTitle>
                  <CardDescription>
                    Client activity and performance
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Bookings</span>
                    <span className="text-2xl font-bold">
                      {client.totalBookings}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Spent</span>
                    <span className="text-2xl font-bold">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(client.totalSpent)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Loyalty Points</span>
                    <span className="text-2xl font-bold">
                      {client.loyaltyPoints}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Additional Information</CardTitle>
                  <CardDescription>
                    Personal details and documentation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {client.nationality && (
                    <div>
                      <p className="text-sm font-medium">Nationality</p>
                      <p className="text-sm text-muted-foreground">
                        {client.nationality}
                      </p>
                    </div>
                  )}
                  {client.passportNumber && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium">Passport Number</p>
                        <p className="text-sm text-muted-foreground">
                          {client.passportNumber}
                        </p>
                      </div>
                    </>
                  )}
                  {client.dateOfBirth && (
                    <>
                      <Separator />
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Date of Birth</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(client.dateOfBirth).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                  {client.assignedAgent && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium">Assigned Agent</p>
                        <p className="text-sm text-muted-foreground">
                          {client.assignedAgent}
                        </p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {client.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {client.notes}
                  </p>
                </CardContent>
              </Card>
            )}
    </div>
  );
}
