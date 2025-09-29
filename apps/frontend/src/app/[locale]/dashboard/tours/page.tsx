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
import { ToursTable } from "@/components/tours/tours-table";
import { useToursStore } from "@/lib/stores/tours.store";
import { getTours } from "@/app/actions/tours.actions";

export default function ToursPage() {
  const {
    tours,
    setTours,
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    getFilteredTours,
  } = useToursStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadTours = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getTours();
    if (result.success) {
      setTours(result.data);
    }
    setIsLoading(false);
  }, [setTours]);

  React.useEffect(() => {
    loadTours();
  }, [loadTours]);

  const filteredTours = getFilteredTours();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Tours</h1>
                  <p className="text-muted-foreground">
                    Manage your tours and their participants
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tours by name, location..."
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
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <div className="p-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-muted-foreground">
                        Loading tours...
                      </div>
                    </div>
                  ) : (
                    <ToursTable
                      data={filteredTours}
                      onTourDeleted={loadTours}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
