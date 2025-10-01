"use client";

import { useState, useEffect } from "react";
import { useTypedTranslations } from "@/lib/i18n";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import {
  TrendingUp,
  DollarSign,
  Target,
  Calendar,
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import {
  getSalesForecast,
  getOpportunityStatistics,
  getWonOpportunities,
  getUpcomingCloseDates,
} from "@/app/actions";
import { format } from "date-fns";
import type { Opportunity } from "@/lib/schemas";

export default function ForecastPage() {
  const dashboardT = useTypedTranslations('dashboard');
  const opportunitiesT = useTypedTranslations('opportunities');
  const commonT = useTypedTranslations('common');

  const [forecastPeriod, setForecastPeriod] = useState<"monthly" | "quarterly" | "yearly">("quarterly");
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [upcomingDeals, setUpcomingDeals] = useState<Opportunity[]>([]);
  const [wonDeals, setWonDeals] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [forecastPeriod]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [forecast, statistics, upcoming, won] = await Promise.all([
        getSalesForecast(forecastPeriod),
        getOpportunityStatistics(),
        getUpcomingCloseDates(5),
        getWonOpportunities({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endDate: new Date(),
        }),
      ]);

      setForecastData(forecast);
      setStats(statistics);
      setUpcomingDeals(upcoming);
      setWonDeals(won);
    } catch (error) {
      console.error("Failed to load forecast data:", error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  const stageData = stats?.byStage
    ? Object.entries(stats.byStage).map(([stage, data]: [string, any]) => ({
        name: stage.replace("_", " "),
        count: data.count,
        value: data.value,
      }))
    : [];

  const competitorData = stats?.topCompetitors || [];

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex justify-center items-center h-96">
          <div className="text-muted-foreground">{commonT('loading')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{dashboardT('salesForecast')}</h1>
          <p className="text-muted-foreground">
            {dashboardT('pipelineAnalysis')} and {dashboardT('performance')}
          </p>
        </div>
        <Select
          value={forecastPeriod}
          onValueChange={(value: any) => setForecastPeriod(value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={commonT('filter')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {dashboardT('totalRevenue')}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats?.expectedRevenue?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {commonT('next')} {forecastPeriod === "monthly" ? "month" : forecastPeriod === "quarterly" ? "quarter" : "year"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {opportunitiesT('pipeline')} {commonT('amount')}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats?.totalPipelineValue?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {commonT('active')} {opportunitiesT('title')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dashboardT('winRate')}</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.winRate?.toFixed(1) || 0}%
            </div>
            <Progress value={stats?.winRate || 0} className="h-2 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {opportunitiesT('closedWon')} This Month
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${wonDeals.reduce((sum, deal) => sum + deal.amount, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {wonDeals.length} {opportunitiesT('closedWon')}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="forecast" className="space-y-4">
        <TabsList>
          <TabsTrigger value="forecast">{dashboardT('salesForecast')}</TabsTrigger>
          <TabsTrigger value="pipeline">{dashboardT('pipelineAnalysis')}</TabsTrigger>
          <TabsTrigger value="performance">{dashboardT('performance')}</TabsTrigger>
          <TabsTrigger value="upcoming">{opportunitiesT('title')}</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast">
          <Card>
            <CardHeader>
              <CardTitle>{dashboardT('salesForecast')}</CardTitle>
              <CardDescription>
                Projected {dashboardT('totalRevenue')} for the {commonT('next')} {forecastPeriod === "monthly" ? "4 months" : forecastPeriod === "quarterly" ? "4 quarters" : "4 years"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="committed"
                    stackId="1"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.8}
                    name="Committed (75%+)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pipeline"
                    stackId="1"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                    name="Pipeline"
                  />
                  <Line
                    type="monotone"
                    dataKey="bestCase"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Best Case"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{opportunitiesT('pipeline')} by {opportunitiesT('stage')}</CardTitle>
                <CardDescription>
                  Distribution of {opportunitiesT('title')} across {opportunitiesT('stage')}s
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stageData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Deal Count by {opportunitiesT('stage')}</CardTitle>
                <CardDescription>
                  Number of {opportunitiesT('title')} in each {opportunitiesT('stage')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stageData.filter(s => s.count > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(props: any) => `${props.name} ${(props.percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {stageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {competitorData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{opportunitiesT('competitorAnalysis')}</CardTitle>
                <CardDescription>
                  Most common {opportunitiesT('competitor')}s in {opportunitiesT('title')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {competitorData.map((competitor: any) => (
                    <div key={competitor.name} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{competitor.name}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={(competitor.count / stats.total) * 100} className="w-32" />
                        <Badge variant="outline">{competitor.count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="performance">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Team {dashboardT('performance')} {dashboardT('metrics')}</CardTitle>
                <CardDescription>
                  Key {dashboardT('performance')} indicators for the sales team
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{dashboardT('averageDealSize')}</span>
                      <span className="font-semibold">
                        ${stats?.averageDealSize?.toLocaleString() || 0}
                      </span>
                    </div>
                    <Progress value={75} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{dashboardT('conversionRate')}</span>
                      <span className="font-semibold">
                        {((stats?.byStage?.closed_won?.count || 0) / stats?.total * 100).toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={(stats?.byStage?.closed_won?.count || 0) / stats?.total * 100} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{opportunitiesT('qualification')}</span>
                      <span className="font-semibold">
                        {stats?.byStage?.qualification?.count || 0}
                      </span>
                    </div>
                    <Progress value={60} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sales Velocity</CardTitle>
                <CardDescription>
                  Speed and efficiency of the sales process
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Average Sales Cycle</span>
                    </div>
                    <span className="font-semibold">32 days</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Deals per Rep</span>
                    </div>
                    <span className="font-semibold">
                      {(stats?.total / 5).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Quota Attainment</span>
                    </div>
                    <span className="font-semibold text-green-600">85%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>{opportunitiesT('expectedCloseDate')}</CardTitle>
              <CardDescription>
                {opportunitiesT('title')} expected to close soon
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{deal.name}</div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(deal.closeDate, "MMM dd, yyyy")}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          ${deal.amount.toLocaleString()}
                        </span>
                        <Badge variant="outline">{deal.probability}%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {deal.closeDate < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Urgent
                        </Badge>
                      )}
                      <Badge className={`bg-${deal.probability >= 75 ? 'green' : deal.probability >= 50 ? 'yellow' : 'gray'}-500`}>
                        {deal.stage.replace("_", " ")}
                      </Badge>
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