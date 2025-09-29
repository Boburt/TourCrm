"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, Download, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import {
  getOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  getOpportunityStatistics,
} from "@/app/actions";
import type { Opportunity, CreateOpportunity, OpportunityStage } from "@/lib/schemas";
import { stageConfig } from "@/lib/schemas/opportunity.schema";
import { toast } from "sonner";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, DollarSign, Calendar, Building } from "lucide-react";

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<OpportunityStage | "all">("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Check URL parameters for actions
    const params = new URLSearchParams(window.location.search);
    if (params.get("create") === "true") {
      setIsCreateDialogOpen(true);
    }
    if (params.get("edit")) {
      // Load and edit the opportunity
      const oppId = params.get("edit");
      loadOpportunityForEdit(oppId!);
    }
  }, []);

  useEffect(() => {
    loadOpportunities();
    loadStatistics();
  }, [searchQuery, stageFilter, currentPage]);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const result = await getOpportunities({
        search: searchQuery || undefined,
        stage: stageFilter === "all" ? undefined : stageFilter,
        page: currentPage,
        limit: 20,
      });
      setOpportunities(result.opportunities);
      setTotalPages(result.totalPages);
    } catch (error) {
      toast.error("Failed to load opportunities");
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const statistics = await getOpportunityStatistics();
      setStats(statistics);
    } catch (error) {
      console.error("Failed to load statistics:", error);
    }
  };

  const loadOpportunityForEdit = async (id: string) => {
    const result = await getOpportunities({});
    const opp = result.opportunities.find(o => o.id === id);
    if (opp) {
      setSelectedOpportunity(opp);
      setIsEditDialogOpen(true);
    }
  };

  const handleCreateOpportunity = async (data: CreateOpportunity) => {
    try {
      await createOpportunity(data);
      toast.success("Opportunity created successfully");
      setIsCreateDialogOpen(false);
      loadOpportunities();
      loadStatistics();
    } catch (error) {
      toast.error("Failed to create opportunity");
    }
  };

  const handleUpdateOpportunity = async (data: CreateOpportunity) => {
    if (!selectedOpportunity) return;
    try {
      await updateOpportunity(selectedOpportunity.id, data);
      toast.success("Opportunity updated successfully");
      setIsEditDialogOpen(false);
      setSelectedOpportunity(null);
      loadOpportunities();
      loadStatistics();
    } catch (error) {
      toast.error("Failed to update opportunity");
    }
  };

  const handleDeleteOpportunity = async (id: string) => {
    if (confirm("Are you sure you want to delete this opportunity?")) {
      try {
        await deleteOpportunity(id);
        toast.success("Opportunity deleted successfully");
        loadOpportunities();
        loadStatistics();
      } catch (error) {
        toast.error("Failed to delete opportunity");
      }
    }
  };

  const handleEditOpportunity = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Opportunities</h1>
          <p className="text-muted-foreground">
            Manage your sales opportunities and deals
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => window.location.href = "/dashboard/pipeline"}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Pipeline View
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Opportunity
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <Progress value={100} className="h-2 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pipeline Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.totalPipelineValue?.toLocaleString() || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.winRate?.toFixed(1) || 0}%
              </div>
              <Progress value={stats.winRate || 0} className="h-2 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg Deal Size
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.averageDealSize?.toLocaleString() || 0}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Opportunities</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search opportunities..."
                  className="pl-8 w-[200px]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select
                value={stageFilter}
                onValueChange={(value) => setStageFilter(value as any)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  {Object.entries(stageConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">
                Loading opportunities...
              </div>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Opportunity</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Probability</TableHead>
                    <TableHead>Close Date</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {opportunities.map((opportunity) => (
                    <TableRow key={opportunity.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{opportunity.name}</div>
                          {opportunity.client && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Building className="h-3 w-3" />
                              {opportunity.client.name}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            stageConfig[opportunity.stage].color
                          }
                        >
                          {stageConfig[opportunity.stage].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">
                            ${opportunity.amount.toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={opportunity.probability}
                            className="w-16 h-2"
                          />
                          <span className="text-sm">
                            {opportunity.probability}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {format(opportunity.closeDate, "MMM dd, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        {opportunity.assignedTo && (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={opportunity.assignedTo.avatar} />
                              <AvatarFallback>
                                {opportunity.assignedTo.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">
                              {opportunity.assignedTo.name}
                            </span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => handleEditOpportunity(opportunity)}
                              className="cursor-pointer"
                            >
                              Edit opportunity
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => window.location.href = "/dashboard/pipeline"}
                              className="cursor-pointer"
                            >
                              View in pipeline
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteOpportunity(opportunity.id)}
                              className="cursor-pointer text-red-600"
                            >
                              Delete opportunity
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-3">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Opportunity</DialogTitle>
            <DialogDescription>
              Add a new opportunity to your sales pipeline
            </DialogDescription>
          </DialogHeader>
          <OpportunityForm
            onSubmit={handleCreateOpportunity}
            onCancel={() => setIsCreateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Opportunity</DialogTitle>
            <DialogDescription>
              Update opportunity information
            </DialogDescription>
          </DialogHeader>
          {selectedOpportunity && (
            <OpportunityForm
              opportunity={selectedOpportunity}
              onSubmit={handleUpdateOpportunity}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedOpportunity(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}