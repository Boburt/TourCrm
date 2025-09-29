"use client";

import * as React from "react";
import { Search, Filter, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { InspectionsTable } from "@/components/representatives/inspections-table";
import { useRepresentativesStore } from "@/lib/stores/representatives.store";
import { getInspections } from "@/app/actions/representatives.actions";

export default function InspectionsPage() {
  const router = useRouter();
  const {
    inspections,
    setInspections,
    searchQuery,
    setSearchQuery,
    selectedInspectionStatus,
    setSelectedInspectionStatus,
    getFilteredInspections,
  } = useRepresentativesStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadInspections = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getInspections();
    if (result.success) {
      setInspections(result.data);
    }
    setIsLoading(false);
  }, [setInspections]);

  React.useEffect(() => {
    loadInspections();
  }, [loadInspections]);

  const filteredInspections = getFilteredInspections();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    Inspections
                  </h1>
                  <p className="text-muted-foreground">
                    View and manage hotel room inspections
                  </p>
                </div>
                <Button
                  onClick={() => router.push("/dashboard/inspections/new")}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Inspection
                </Button>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search inspections..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={selectedInspectionStatus}
                    onValueChange={(value) =>
                      setSelectedInspectionStatus(
                        value as typeof selectedInspectionStatus
                      )
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="clean">Clean</SelectItem>
                      <SelectItem value="needs_cleaning">
                        Needs Cleaning
                      </SelectItem>
                      <SelectItem value="needs_repair">Needs Repair</SelectItem>
                      <SelectItem value="maintenance_required">
                        Maintenance Required
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <div className="p-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-muted-foreground">
                        Loading inspections...
                      </div>
                    </div>
                  ) : (
                    <InspectionsTable
                      data={filteredInspections}
                      onInspectionDeleted={loadInspections}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
