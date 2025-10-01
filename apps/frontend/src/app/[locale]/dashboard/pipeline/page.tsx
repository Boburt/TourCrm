"use client";

import { useState, useEffect, useCallback } from "react";
import { useTypedTranslations } from "@/lib/i18n";
import { Plus, Filter, TrendingUp, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PipelineBoard } from "@/components/opportunities/pipeline-board";
import {
  getOpportunities,
  moveOpportunityStage,
  deleteOpportunity,
  getOpportunityStatistics,
} from "@/app/actions";
import type { Opportunity } from "@/lib/schemas";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function PipelinePage() {
  const opportunitiesT = useTypedTranslations('opportunities');
  const commonT = useTypedTranslations('common');

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  useEffect(() => {
    loadOpportunities();
    loadStatistics();
  }, [assigneeFilter]);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const result = await getOpportunities({
        assigneeId: assigneeFilter === "all" ? undefined : assigneeFilter,
        limit: 100,
      });
      setOpportunities(result.opportunities);
    } catch (error) {
      toast.error(`${commonT('error')}: ${opportunitiesT('title').toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const statistics = await getOpportunityStatistics();
      setStats(statistics);
    } catch (error) {
      console.error(`${commonT('error')}:`, error);
    }
  };

  const handleStageChange = useCallback(async (
    opportunityId: string,
    newStage: any
  ) => {
    // Optimistic update - update state immediately
    setOpportunities(prevOpportunities =>
      prevOpportunities.map(opp =>
        opp.id === opportunityId
          ? { ...opp, stage: newStage }
          : opp
      )
    );

    try {
      await moveOpportunityStage(opportunityId, newStage);
      toast.success(`${opportunitiesT('opportunity')} ${commonT('update')}`);
      // Only reload statistics, opportunities are already updated
      loadStatistics();
    } catch (error) {
      // Revert optimistic update on error
      const result = await getOpportunities({
        assigneeId: assigneeFilter === "all" ? undefined : assigneeFilter,
        limit: 100,
      });
      setOpportunities(result.opportunities);
      toast.error(`${commonT('error')}: ${commonT('update')}`);
    }
  }, [assigneeFilter]);

  const handleDeleteOpportunity = useCallback(async (id: string) => {
    if (confirm(`${commonT('confirm')} ${commonT('delete')} ${opportunitiesT('opportunity').toLowerCase()}?`)) {
      // Optimistic update - remove from state immediately
      const originalOpportunities = opportunities;
      setOpportunities(prevOpportunities =>
        prevOpportunities.filter(opp => opp.id !== id)
      );

      try {
        await deleteOpportunity(id);
        toast.success(opportunitiesT('opportunityDeleted'));
        // Only reload statistics, opportunities are already updated
        loadStatistics();
      } catch (error) {
        // Revert optimistic update on error
        setOpportunities(originalOpportunities);
        toast.error(`${commonT('error')}: ${commonT('delete')}`);
      }
    }
  }, [opportunities]);

  const handleEditOpportunity = useCallback((opportunity: Opportunity) => {
    // Navigate to opportunities page with edit mode
    window.location.href = `/dashboard/opportunities?edit=${opportunity.id}`;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Sales Pipeline</h1>
          <p className="text-muted-foreground">
            Track opportunities through your sales stages
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              <SelectItem value="usr_001">John Smith</SelectItem>
              <SelectItem value="usr_002">Sarah Johnson</SelectItem>
              <SelectItem value="usr_003">Michael Brown</SelectItem>
              <SelectItem value="usr_004">Emma Wilson</SelectItem>
              <SelectItem value="usr_005">David Martinez</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => window.location.href = "/dashboard/opportunities?create=true"}>
            <Plus className="h-4 w-4 mr-2" />
            Add Opportunity
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Pipeline
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.totalPipelineValue?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Active opportunities
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Expected Revenue
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.expectedRevenue?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Based on probability
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Closed Won
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${stats.closedWonValue?.toLocaleString() || 0}
              </div>
              <Progress
                value={
                  stats.closedWonValue && stats.totalPipelineValue
                    ? (stats.closedWonValue / (stats.closedWonValue + stats.totalPipelineValue)) * 100
                    : 0
                }
                className="h-2 mt-2"
              />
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
              <p className="text-xs text-muted-foreground">
                Of closed deals
              </p>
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
              <p className="text-xs text-muted-foreground">
                Per opportunity
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="border-0 shadow-none">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="text-muted-foreground">
                Loading pipeline...
              </div>
            </div>
          ) : (
            <PipelineBoard
              opportunities={opportunities}
              onStageChange={handleStageChange}
              onEdit={handleEditOpportunity}
              onDelete={handleDeleteOpportunity}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}