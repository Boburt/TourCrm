import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { useTypedTranslations } from "@/lib/i18n";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DashboardStatsProps {
  stats: {
    clients: {
      total: number;
      active: number;
      growth: number;
    };
    bookings: {
      total: number;
      confirmed: number;
      pending: number;
      recent: number;
    };
    revenue: {
      total: number;
      currency: string;
      growth: number;
    };
    tours: {
      total: number;
      active: number;
    };
  };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const dashboardT = useTypedTranslations('dashboard');
  const commonT = useTypedTranslations('common');

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card bg-gradient-to-t from-primary/5 to-card shadow-xs dark:bg-card">
        <CardHeader className="relative">
          <CardDescription>{dashboardT('totalRevenue')}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {formatCurrency(stats.revenue.total, stats.revenue.currency)}
          </CardTitle>
          <div className="absolute right-4 top-4">
            <Badge variant="outline" className="flex gap-1 rounded-lg text-xs">
              <TrendingUpIcon className="size-3" />+{stats.revenue.growth}%
            </Badge>
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {dashboardT('monthlyRevenue')} <TrendingUpIcon className="size-4" />
          </div>
          <div className="text-muted-foreground">{dashboardT('fromConfirmedBookings')}</div>
        </CardFooter>
      </Card>

      <Card className="@container/card bg-gradient-to-t from-primary/5 to-card shadow-xs dark:bg-card">
        <CardHeader className="relative">
          <CardDescription>{dashboardT('totalBookings')}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {stats.bookings.total}
          </CardTitle>
          <div className="absolute right-4 top-4">
            <Badge variant="outline" className="flex gap-1 rounded-lg text-xs">
              <TrendingUpIcon className="size-3" />
              {stats.bookings.recent} {dashboardT('new')}
            </Badge>
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {stats.bookings.confirmed} confirmed, {stats.bookings.pending} pending
          </div>
          <div className="text-muted-foreground">
            {stats.bookings.recent} bookings this month
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card bg-gradient-to-t from-primary/5 to-card shadow-xs dark:bg-card">
        <CardHeader className="relative">
          <CardDescription>{commonT('active')} {dashboardT('totalClients')}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {stats.clients.active}
          </CardTitle>
          <div className="absolute right-4 top-4">
            <Badge variant="outline" className="flex gap-1 rounded-lg text-xs">
              <TrendingUpIcon className="size-3" />+{stats.clients.growth}%
            </Badge>
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {dashboardT('strongClientRetention')} <TrendingUpIcon className="size-4" />
          </div>
          <div className="text-muted-foreground">
            {stats.clients.total} {commonT('total')} {dashboardT('totalClients')}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card bg-gradient-to-t from-primary/5 to-card shadow-xs dark:bg-card">
        <CardHeader className="relative">
          <CardDescription>{dashboardT('activeGuides')}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {stats.tours.active}
          </CardTitle>
          <div className="absolute right-4 top-4">
            <Badge variant="outline" className="flex gap-1 rounded-lg text-xs">
              {stats.tours.active} {commonT('active')}
            </Badge>
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {dashboardT('scheduledToursRunning')}
          </div>
          <div className="text-muted-foreground">
            {stats.tours.total} {commonT('total')} tours
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
