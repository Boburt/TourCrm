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
import { HotelsTable } from "@/components/hotels/hotels-table";
import { CreateHotelDialog } from "@/components/hotels/create-hotel-dialog";
import { useHotelsStore } from "@/lib/stores/hotels.store";
import { getHotels } from "@/app/actions/hotels.actions";

export default function HotelsPage() {
  const {
    hotels,
    setHotels,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    getFilteredHotels,
  } = useHotelsStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadHotels = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getHotels();
    if (result.success) {
      setHotels(result.data);
    }
    setIsLoading(false);
  }, [setHotels]);

  React.useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const filteredHotels = getFilteredHotels();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Hotels</h1>
                  <p className="text-muted-foreground">
                    Manage your hotel inventory and room availability
                  </p>
                </div>
                <CreateHotelDialog onHotelCreated={loadHotels} />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search hotels by name, city, or country..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={selectedCategory}
                    onValueChange={(value) =>
                      setSelectedCategory(value as typeof selectedCategory)
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="luxury">Luxury</SelectItem>
                      <SelectItem value="upscale">Upscale</SelectItem>
                      <SelectItem value="midscale">Midscale</SelectItem>
                      <SelectItem value="economy">Economy</SelectItem>
                      <SelectItem value="budget">Budget</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="under_renovation">
                        Under Renovation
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
                        Loading hotels...
                      </div>
                    </div>
                  ) : (
                    <HotelsTable
                      data={filteredHotels}
                      onHotelDeleted={loadHotels}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
