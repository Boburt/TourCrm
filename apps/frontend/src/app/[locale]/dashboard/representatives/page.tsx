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
import { RepresentativesTable } from "@/components/representatives/representatives-table";
import { CreateRepresentativeDialog } from "@/components/representatives/create-representative-dialog";
import { useRepresentativesStore } from "@/lib/stores/representatives.store";
import { getRepresentatives } from "@/app/actions/representatives.actions";

export default function RepresentativesPage() {
  const {
    representatives,
    setRepresentatives,
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    getFilteredRepresentatives,
  } = useRepresentativesStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadRepresentatives = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getRepresentatives();
    if (result.success) {
      setRepresentatives(result.data);
    }
    setIsLoading(false);
  }, [setRepresentatives]);

  React.useEffect(() => {
    loadRepresentatives();
  }, [loadRepresentatives]);

  const filteredRepresentatives = getFilteredRepresentatives();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Representatives
                  </h1>
                  <p className="text-muted-foreground">
                    Manage hotel representatives and their inspections
                  </p>
                </div>
                <CreateRepresentativeDialog
                  onRepresentativeCreated={loadRepresentatives}
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search representatives by name, email, or phone..."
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
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on_leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <div className="p-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-muted-foreground">
                        Loading representatives...
                      </div>
                    </div>
                  ) : (
                    <RepresentativesTable
                      data={filteredRepresentatives}
                      onRepresentativeDeleted={loadRepresentatives}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
