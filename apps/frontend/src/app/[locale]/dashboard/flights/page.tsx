"use client";

import * as React from "react";
import { Search, Filter } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FlightsTable } from "@/components/flights/flights-table";
import { CreateFlightDialog } from "@/components/flights/create-flight-dialog";
import { useFlightsStore } from "@/lib/stores/flights.store";
import { getFlights } from "@/app/actions/flights.actions";

export default function FlightsPage() {
  const {
    flights,
    setFlights,
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    getFilteredFlights,
  } = useFlightsStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadFlights = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getFlights();
    if (result.success) {
      setFlights(result.data);
    }
    setIsLoading(false);
  }, [setFlights]);

  React.useEffect(() => {
    loadFlights();
  }, [loadFlights]);

  const filteredFlights = getFilteredFlights();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Charter Flights</h1>
                  <p className="text-muted-foreground">
                    Manage your charter flight inventory and seat availability
                  </p>
                </div>
                <CreateFlightDialog onFlightCreated={loadFlights} />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by flight number, airline, or route..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={selectedStatus}
                    onValueChange={(value) =>
                      setSelectedStatus(value as typeof selectedStatus)
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <div className="p-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-muted-foreground">
                        Loading flights...
                      </div>
                    </div>
                  ) : (
                    <FlightsTable
                      data={filteredFlights}
                      onFlightDeleted={loadFlights}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}