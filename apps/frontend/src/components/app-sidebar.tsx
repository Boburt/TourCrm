"use client";

import * as React from "react";
import Link from "next/link";
import { useTypedTranslations } from "@/lib/i18n";
import {
  ArrowUpCircleIcon,
  BarChartIcon,
  CameraIcon,
  ClipboardListIcon,
  DatabaseIcon,
  FileCodeIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  HelpCircleIcon,
  LayoutDashboardIcon,
  ListIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
  MapIcon,
  UserIcon,
  DollarSignIcon,
  ReceiptIcon,
  LandmarkIcon,
  PackageIcon,
  PlaneIcon,
  UserCogIcon,
  WalletIcon,
  ScaleIcon,
  TrendingUpIcon,
  ActivityIcon,
  BrainIcon,
  MailIcon,
  TrophyIcon,
  UserPlusIcon,
  TargetIcon,
  LayersIcon,
  ChartBarIcon,
} from "lucide-react";

import { NavDocuments } from "@/components/nav-documents";
import { NavMain } from "@/components/nav-main";
import { NavGrouped } from "@/components/nav-grouped";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Hook to get translated navigation data
function useNavigationData() {
  const navT = useTypedTranslations('navigation');
  const commonT = useTypedTranslations('common');

  return {
    user: {
      name: "Admin User",
      email: "admin@tourcrm.com",
      avatar: "/avatars/admin.jpg",
    },
    dashboard: {
      title: navT('dashboard'),
      url: "/dashboard",
      icon: LayoutDashboardIcon,
    },
    navGroups: [
      {
        title: navT('salesPipeline'),
        icon: TrendingUpIcon,
        items: [
          {
            title: navT('leads'),
            url: "/dashboard/leads",
            icon: UserPlusIcon,
          },
          {
            title: navT('opportunities'),
            url: "/dashboard/opportunities",
            icon: TargetIcon,
          },
          {
            title: navT('pipeline'),
            url: "/dashboard/pipeline",
            icon: LayersIcon,
          },
          {
            title: navT('forecast'),
            url: "/dashboard/forecast",
            icon: ChartBarIcon,
          },
        ],
      },
      {
        title: navT('customers'),
        icon: UsersIcon,
        items: [
          {
            title: navT('clients'),
            url: "/dashboard/clients",
            icon: UsersIcon,
          },
          {
            title: navT('representatives'),
            url: "/dashboard/representatives",
            icon: UsersIcon,
          },
        ],
      },
      {
        title: navT('marketing'),
        icon: MailIcon,
        items: [
          {
            title: navT('campaigns'),
            url: "/dashboard/campaigns",
            icon: MailIcon,
          },
          {
            title: navT('loyalty'),
            url: "/dashboard/loyalty",
            icon: TrophyIcon,
          },
        ],
      },
      {
        title: navT('products'),
        icon: PackageIcon,
        items: [
          {
            title: navT('tours'),
            url: "/dashboard/tours",
            icon: MapIcon,
          },
          {
            title: navT('packages'),
            url: "/dashboard/packages",
            icon: PackageIcon,
          },
          {
            title: navT('attractions'),
            url: "/dashboard/attractions",
            icon: LandmarkIcon,
          },
          {
            title: navT('hotels'),
            url: "/dashboard/hotels",
            icon: DatabaseIcon,
          },
        ],
      },
      {
        title: navT('operations'),
        icon: ClipboardListIcon,
        items: [
          {
            title: navT('bookings'),
            url: "/dashboard/bookings",
            icon: ClipboardListIcon,
          },
          {
            title: navT('flights'),
            url: "/dashboard/flights",
            icon: PlaneIcon,
          },
          {
            title: navT('guides'),
            url: "/dashboard/guides",
            icon: UserIcon,
          },
          {
            title: navT('inspections'),
            url: "/dashboard/inspections",
            icon: ClipboardListIcon,
          },
        ],
      },
      {
        title: navT('finance'),
        icon: DollarSignIcon,
        items: [
          {
            title: navT('balanceSheet'),
            url: "/dashboard/balance-sheet",
            icon: ScaleIcon,
          },
          {
            title: navT('cashFlow'),
            url: "/dashboard/cash-flow",
            icon: TrendingUpIcon,
          },
          {
            title: navT('expenses'),
            url: "/dashboard/finance/expenses",
            icon: ReceiptIcon,
          },
          {
            title: navT('futureCosts'),
            url: "/dashboard/future-costs",
            icon: DollarSignIcon,
          },
        ],
      },
      {
        title: navT('analytics'),
        icon: ActivityIcon,
        items: [
          {
            title: navT('kpi'),
            url: "/dashboard/kpi",
            icon: ActivityIcon,
          },
          {
            title: navT('expenseForecast'),
            url: "/dashboard/expense-forecast",
            icon: BrainIcon,
          },
        ],
      },
      {
        title: navT('team'),
        icon: UserCogIcon,
        items: [
          {
            title: navT('employees'),
            url: "/dashboard/employees",
            icon: UserCogIcon,
          },
          {
            title: navT('payrolls'),
            url: "/dashboard/payrolls",
            icon: WalletIcon,
          },
        ],
      },
    ],
    navSecondary: [
      {
        title: navT('settings'),
        url: "/settings",
        icon: SettingsIcon,
      },
      {
        title: navT('profile'),
        url: "/profile",
        icon: UsersIcon,
      },
      {
        title: commonT('search'),
        url: "#",
        icon: SearchIcon,
      },
    ],
    documents: [
      {
        name: navT('reports'),
        url: "/reports",
        icon: ClipboardListIcon,
      },
      {
        name: navT('dashboard'),
        url: "/analytics",
        icon: BarChartIcon,
      },
    ],
  };
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const data = useNavigationData();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard">
                <ArrowUpCircleIcon className="h-5 w-5" />
                <span className="text-base font-semibold">Tour CRM</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={[data.dashboard]} />
        <NavGrouped groups={data.navGroups} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
