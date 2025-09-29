"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  MousePointer,
  Mail,
  Users,
  TrendingUp,
  Globe,
  Smartphone,
  Monitor
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCampaignById, getCampaignAnalytics } from "@/app/actions/campaigns.actions";
import type { EmailCampaign, CampaignAnalytics } from "@/lib/schemas/email-campaign.schema";
import { format } from "date-fns";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

export default function CampaignAnalyticsPage() {
  const params = useParams();
  const router = useRouter();
  const [campaign, setCampaign] = useState<EmailCampaign | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [campaignData, analyticsData] = await Promise.all([
        getCampaignById(params.id as string),
        getCampaignAnalytics(params.id as string)
      ]);
      setCampaign(campaignData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error("Failed to load analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">Loading analytics...</div>
      </div>
    );
  }

  if (!campaign || !analytics) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">Campaign not found</div>
      </div>
    );
  }

  const deviceData = Object.entries(analytics.deviceStats).map(([device, count]) => ({
    name: device.charAt(0).toUpperCase() + device.slice(1),
    value: count
  }));

  const hourlyData = analytics.hourlyStats.map((stat) => ({
    time: format(stat.hour, "HH:mm"),
    sent: stat.sent,
    opened: stat.opened,
    clicked: stat.clicked
  }));

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/dashboard/campaigns")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{campaign.name}</h1>
            <p className="text-muted-foreground">{campaign.subject}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          Sent {campaign.sentAt ? format(campaign.sentAt, "MMM d, yyyy") : "Not sent"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <Mail className="inline mr-2 h-4 w-4" />
              Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.sent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {campaign.delivered.toLocaleString()} delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <Eye className="inline mr-2 h-4 w-4" />
              Opens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.opened.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {campaign.openRate.toFixed(1)}% rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <MousePointer className="inline mr-2 h-4 w-4" />
              Clicks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.clicked.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {campaign.clickRate.toFixed(1)}% rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <TrendingUp className="inline mr-2 h-4 w-4" />
              Conversions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.conversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              conversion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              <Users className="inline mr-2 h-4 w-4" />
              Audience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.audienceCount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {campaign.unsubscribed} unsubscribed
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="links">Link Clicks</TabsTrigger>
          <TabsTrigger value="geography">Geography</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Performance Over Time</CardTitle>
              <CardDescription>
                Hourly breakdown of sends, opens, and clicks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sent"
                    stroke="#0088FE"
                    name="Sent"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="opened"
                    stroke="#00C49F"
                    name="Opened"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="clicked"
                    stroke="#FFBB28"
                    name="Clicked"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Device Types</CardTitle>
                <CardDescription>
                  Breakdown by device category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Operating Systems</CardTitle>
                <CardDescription>
                  Email client breakdown
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={Object.entries(analytics.clientStats).map(([client, count]) => ({
                      client: client.charAt(0).toUpperCase() + client.slice(1),
                      count
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="client" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="links" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Clicked Links</CardTitle>
              <CardDescription>
                Most popular links in your campaign
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.linkClicks.map((link, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{link.url}</p>
                      <p className="text-xs text-muted-foreground">
                        {link.uniqueClicks} unique clicks
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{link.clicks}</p>
                      <p className="text-xs text-muted-foreground">total clicks</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="geography" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Geographic Distribution</CardTitle>
              <CardDescription>
                Campaign reach by location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics.geoStats
                  .sort((a, b) => b.opens - a.opens)
                  .slice(0, 10)
                  .map((geo, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{geo.country}</p>
                          {geo.city && (
                            <p className="text-xs text-muted-foreground">
                              {geo.city}{geo.region && `, ${geo.region}`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-4 text-right">
                        <div>
                          <p className="font-medium">{geo.opens}</p>
                          <p className="text-xs text-muted-foreground">opens</p>
                        </div>
                        <div>
                          <p className="font-medium">{geo.clicks}</p>
                          <p className="text-xs text-muted-foreground">clicks</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}