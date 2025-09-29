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
import { GuidesTable } from "@/components/guides/guides-table";
import { useGuidesStore } from "@/lib/stores/guides.store";
import { getGuides } from "@/app/actions/guides.actions";

export default function GuidesPage() {
  const {
    guides,
    setGuides,
    searchQuery,
    setSearchQuery,
    selectedStatus,
    setSelectedStatus,
    getFilteredGuides,
  } = useGuidesStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadGuides = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getGuides();
    if (result.success) {
      setGuides(result.data);
    }
    setIsLoading(false);
  }, [setGuides]);

  React.useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  const filteredGuides = getFilteredGuides();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Guides</h1>
                  <p className="text-muted-foreground">
                    Manage your tour guides and their schedules
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search guides by name, email, or language..."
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
                        Loading guides...
                      </div>
                    </div>
                  ) : (
                    <GuidesTable
                      data={filteredGuides}
                      onGuideDeleted={loadGuides}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
