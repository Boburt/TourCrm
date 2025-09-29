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
import { ClientsTable } from "@/components/clients/clients-table";
import { CreateClientDialog } from "@/components/clients/create-client-dialog";
import { useClientsStore } from "@/lib/stores/clients.store";
import { getClients } from "@/app/actions/clients.actions";

export default function ClientsPage() {
  const {
    clients,
    setClients,
    searchQuery,
    setSearchQuery,
    selectedSegment,
    setSelectedSegment,
    getFilteredClients,
  } = useClientsStore();

  const [isLoading, setIsLoading] = React.useState(true);

  const loadClients = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getClients();
    if (result.success) {
      setClients(result.data);
    }
    setIsLoading(false);
  }, [setClients]);

  React.useEffect(() => {
    loadClients();
  }, [loadClients]);

  const filteredClients = getFilteredClients();

  return (
    <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
                  <p className="text-muted-foreground">
                    Manage your client database and relationships
                  </p>
                </div>
                <CreateClientDialog onClientCreated={loadClients} />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clients by name, email, or phone..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={selectedSegment}
                    onValueChange={(value) =>
                      setSelectedSegment(value as typeof selectedSegment)
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by segment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Segments</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                      <SelectItem value="regular">Regular</SelectItem>
                      <SelectItem value="budget">Budget</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <div className="p-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-muted-foreground">
                        Loading clients...
                      </div>
                    </div>
                  ) : (
                    <ClientsTable
                      data={filteredClients}
                      onClientDeleted={loadClients}
                    />
                  )}
                </div>
              </div>
            </div>
    </div>
  );
}
