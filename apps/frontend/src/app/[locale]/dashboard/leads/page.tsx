"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, Download, Upload } from "lucide-react";
import { useTypedTranslations } from "@/lib/i18n";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeadsTable } from "@/components/leads/leads-table";
import { LeadForm } from "@/components/leads/lead-form";
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  getLeadStatistics,
  convertLeadToOpportunity,
} from "@/app/actions";
import type { Lead, CreateLead, LeadStatus } from "@/lib/schemas";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function LeadsPage() {
  const leadsT = useTypedTranslations('leads');
  const commonT = useTypedTranslations('common');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadLeads();
    loadStatistics();
  }, [searchQuery, statusFilter, sourceFilter, currentPage]);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const result = await getLeads({
        search: searchQuery || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        source: sourceFilter === "all" ? undefined : sourceFilter as any,
        page: currentPage,
        limit: 20,
      });
      setLeads(result.leads);
      setTotalPages(result.totalPages);
    } catch (error) {
      toast.error(`${commonT('error')}: ${leadsT('title').toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const statistics = await getLeadStatistics();
      setStats(statistics);
    } catch (error) {
      console.error(`${commonT('error')}:`, error);
    }
  };

  const handleCreateLead = async (data: CreateLead) => {
    try {
      await createLead(data);
      toast.success(leadsT('leadCreated'));
      setIsCreateDialogOpen(false);
      loadLeads();
      loadStatistics();
    } catch (error) {
      toast.error(leadsT('leadCreated').replace(leadsT('title'), commonT('error')));
    }
  };

  const handleUpdateLead = async (data: CreateLead) => {
    if (!selectedLead) return;
    try {
      await updateLead(selectedLead.id, data);
      toast.success(leadsT('leadUpdated'));
      setIsEditDialogOpen(false);
      setSelectedLead(null);
      loadLeads();
      loadStatistics();
    } catch (error) {
      toast.error(`${commonT('error')}: ${commonT('update')}`);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (confirm(`${commonT('confirm')} ${commonT('delete')} ${leadsT('lead').toLowerCase()}?`)) {
      try {
        await deleteLead(id);
        toast.success(leadsT('leadDeleted'));
        loadLeads();
        loadStatistics();
      } catch (error) {
        toast.error(`${commonT('error')}: ${commonT('delete')}`);
      }
    }
  };

  const handleConvertLead = async (lead: Lead) => {
    const name = prompt(`${commonT('name')}:`);
    if (!name) return;

    const amount = prompt(`${commonT('amount')}:`);
    if (!amount || isNaN(Number(amount))) return;

    try {
      const result = await convertLeadToOpportunity(lead.id, {
        name,
        amount: Number(amount),
        closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });

      if (result.success) {
        toast.success(leadsT('leadConverted'));
        loadLeads();
        loadStatistics();
      } else {
        toast.error(result.error || `${commonT('error')}: ${leadsT('convertLead')}`);
      }
    } catch (error) {
      toast.error(`${commonT('error')}: ${leadsT('convertLead')}`);
    }
  };

  const handleEditLead = (lead: Lead) => {
    setSelectedLead(lead);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Leads Management</h1>
          <p className="text-muted-foreground">
            Track and manage your sales leads
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Lead
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <Progress value={100} className="h-2 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Qualified</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.byStatus?.qualified || 0}</div>
              <Progress
                value={(stats.byStatus?.qualified || 0) / stats.total * 100}
                className="h-2 mt-2 bg-green-100"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.conversionRate?.toFixed(1)}%</div>
              <Progress value={stats.conversionRate} className="h-2 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats.averageBudget?.toLocaleString() || 0}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Leads</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={`${commonT('search')} ${leadsT('title').toLowerCase()}...`}
                  className="pl-8 w-[200px]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as any)}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={commonT('status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="unqualified">Unqualified</SelectItem>
                  <SelectItem value="converted">Converted</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={sourceFilter}
                onValueChange={setSourceFilter}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={leadsT('source')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="social_media">Social Media</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                  <SelectItem value="advertisement">Advertisement</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">Loading leads...</div>
            </div>
          ) : (
            <LeadsTable
              leads={leads}
              onEdit={handleEditLead}
              onDelete={handleDeleteLead}
              onConvert={handleConvertLead}
            />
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
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Lead</DialogTitle>
            <DialogDescription>
              Add a new lead to your sales pipeline
            </DialogDescription>
          </DialogHeader>
          <LeadForm
            onSubmit={handleCreateLead}
            onCancel={() => setIsCreateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
            <DialogDescription>
              Update lead information
            </DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <LeadForm
              lead={selectedLead}
              onSubmit={handleUpdateLead}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedLead(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}