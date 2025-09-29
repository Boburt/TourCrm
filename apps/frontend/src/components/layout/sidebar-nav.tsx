"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Hotel,
  Map,
  UserCheck,
  DollarSign,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/schemas";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    title: "dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "agent", "manager", "finance"],
  },
  {
    title: "clients",
    href: "/clients",
    icon: Users,
    roles: ["admin", "agent", "manager"],
  },
  {
    title: "bookings",
    href: "/bookings",
    icon: Calendar,
    roles: ["admin", "agent", "manager"],
  },
  {
    title: "hotels",
    href: "/hotels",
    icon: Hotel,
    roles: ["admin", "manager", "representative"],
  },
  {
    title: "tours",
    href: "/tours",
    icon: Map,
    roles: ["admin", "agent", "manager", "guide"],
  },
  {
    title: "guides",
    href: "/guides",
    icon: UserCheck,
    roles: ["admin", "manager"],
  },
  {
    title: "representatives",
    href: "/representatives",
    icon: UserCheck,
    roles: ["admin", "manager"],
  },
  {
    title: "finance",
    href: "/finance",
    icon: DollarSign,
    roles: ["admin", "finance", "manager"],
  },
  {
    title: "reports",
    href: "/reports",
    icon: BarChart3,
    roles: ["admin", "manager", "finance"],
  },
  {
    title: "settings",
    href: "/settings",
    icon: Settings,
    roles: ["admin", "agent", "manager", "representative", "guide", "finance"],
  },
];

export function SidebarNav() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const { currentUser } = useAuthStore();

  const filteredNavItems = navItems.filter((item) =>
    currentUser?.role ? item.roles.includes(currentUser.role) : false
  );

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={isActive}>
                  <Link href={item.href}>
                    <Icon />
                    <span>{t(item.title)}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
