import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { DataTable } from "@/components/data-table";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import {
  getDashboardStats,
  getRecentActivity,
} from "@/app/actions/dashboard.actions";
import { getTranslations } from "next-intl/server";

import data from "./data.json";

export default async function DashboardPage() {
  const statsResponse = await getDashboardStats();
  const activityResponse = await getRecentActivity();
  const t = await getTranslations('common');

  if (!statsResponse.success || !activityResponse.success) {
    return <div>{t('error')} loading dashboard data</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <DashboardStats stats={statsResponse.data} />
      <ChartAreaInteractive />
      <DataTable data={data} />
    </div>
  );
}
