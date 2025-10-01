"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTypedTranslations } from "@/lib/i18n";
import { Plus, Mail, Filter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CampaignList } from "@/components/campaigns/campaign-list";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CampaignForm } from "@/components/campaigns/campaign-form";
import { getCampaigns, createCampaign, deleteCampaign, sendCampaign, getCampaignStats } from "@/app/actions/campaigns.actions";
import type { EmailCampaign } from "@/lib/schemas/email-campaign.schema";
import { CampaignStatus, CampaignType } from "@/lib/schemas/email-campaign.schema";
import { toast } from "sonner";

export default function CampaignsPage() {
  const campaignsT = useTypedTranslations('campaigns');
  const commonT = useTypedTranslations('common');

  const router = useRouter();
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    loadCampaigns();
    loadStats();
  }, [statusFilter, typeFilter, searchTerm]);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const result = await getCampaigns({
        status: statusFilter === "all" ? undefined : statusFilter,
        type: typeFilter === "all" ? undefined : typeFilter,
        search: searchTerm || undefined
      });
      setCampaigns(result.data);
    } catch (error) {
      toast.error(`${commonT('error')}: Failed to load ${campaignsT('title')}`);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getCampaignStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  const handleCreateCampaign = async (data: Partial<EmailCampaign>) => {
    try {
      await createCampaign(data);
      toast.success(campaignsT('campaignCreated'));
      setShowCreateDialog(false);
      loadCampaigns();
      loadStats();
    } catch (error) {
      toast.error(`${commonT('error')}: ${commonT('create')} ${campaignsT('campaign').toLowerCase()}`);
    }
  };

  const handleDeleteCampaign = async (campaign: EmailCampaign) => {
    if (confirm(`${commonT('confirm')} ${commonT('delete')} "${campaign.name}"?`)) {
      try {
        await deleteCampaign(campaign.id);
        toast.success(campaignsT('campaignDeleted'));
        loadCampaigns();
        loadStats();
      } catch (error) {
        toast.error(`${commonT('error')}: ${commonT('delete')} ${campaignsT('campaign').toLowerCase()}`);
      }
    }
  };

  const handleSendCampaign = async (campaign: EmailCampaign) => {
    if (confirm(`${commonT('confirm')} ${campaignsT('send') || 'send'} "${campaign.name}"?`)) {
      try {
        await sendCampaign(campaign.id);
        toast.success(`${campaignsT('campaign')} ${campaignsT('sending')}`);
        loadCampaigns();
      } catch (error) {
        toast.error(`${commonT('error')}: ${campaignsT('send') || 'send'}`);
      }
    }
  };

  const handleViewAnalytics = (campaign: EmailCampaign) => {
    router.push(`/dashboard/campaigns/${campaign.id}/analytics`);
  };

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{campaignsT('emailCampaigns')}</h1>
          <p className="text-muted-foreground">{campaignsT('campaignManagement')} and track your {campaignsT('emailMarketing')} {campaignsT('title')}</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {campaignsT('createCampaign')}
        </Button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{commonT('total')} {campaignsT('title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCampaigns}</div>
              <p className="text-xs text-muted-foreground">
                {stats.draftCampaigns} drafts
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Emails Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSent.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {stats.sentCampaigns} campaigns
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{campaignsT('openRate')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgOpenRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalOpened.toLocaleString()} opens
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Avg Click Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgClickRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalClicked.toLocaleString()} clicks
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Campaigns</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={`${commonT('search')} ${campaignsT('title').toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-[200px]"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={`${commonT('status')}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.values(CampaignStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={commonT('type')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.values(CampaignType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading campaigns...</div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-8">
              <Mail className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-2 text-muted-foreground">No campaigns found</p>
              <Button
                className="mt-4"
                onClick={() => setShowCreateDialog(true)}
              >
                Create Your First Campaign
              </Button>
            </div>
          ) : (
            <CampaignList
              campaigns={campaigns}
              onDelete={handleDeleteCampaign}
              onSend={handleSendCampaign}
              onView={handleViewAnalytics}
              onEdit={(campaign) => router.push(`/dashboard/campaigns/${campaign.id}/edit`)}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
          </DialogHeader>
          <CampaignForm
            onSubmit={handleCreateCampaign}
            onCancel={() => setShowCreateDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}