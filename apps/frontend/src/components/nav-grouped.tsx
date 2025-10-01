"use client";

import * as React from "react";
import { ChevronDownIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export interface NavGroup {
  title: string;
  icon?: LucideIcon;
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
  }[];
}

interface NavGroupedProps {
  groups: NavGroup[];
}

export function NavGrouped({ groups }: NavGroupedProps) {
  const pathname = usePathname();

  // Remove locale from pathname for comparison (e.g., /ru/dashboard/tours -> /dashboard/tours)
  const pathnameWithoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '');

  // State to manage which groups are open
  // Key is group title, value is boolean
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    // Initialize from localStorage or set all to false
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('tour-crm-sidebar-groups');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return {};
        }
      }
    }
    return {};
  });

  // Find which group contains the active item and auto-expand it
  React.useEffect(() => {
    const activeGroup = groups.find(group =>
      group.items.some(item =>
        pathnameWithoutLocale === item.url ||
        (item.url !== "/dashboard" && pathnameWithoutLocale.startsWith(item.url))
      )
    );

    if (activeGroup && !openGroups[activeGroup.title]) {
      setOpenGroups(prev => {
        const updated = { ...prev, [activeGroup.title]: true };
        if (typeof window !== 'undefined') {
          localStorage.setItem('tour-crm-sidebar-groups', JSON.stringify(updated));
        }
        return updated;
      });
    }
  }, [pathnameWithoutLocale, groups, openGroups]);

  const toggleGroup = (groupTitle: string) => {
    setOpenGroups(prev => {
      const updated = { ...prev, [groupTitle]: !prev[groupTitle] };
      if (typeof window !== 'undefined') {
        localStorage.setItem('tour-crm-sidebar-groups', JSON.stringify(updated));
      }
      return updated;
    });
  };

  return (
    <>
      {groups.map((group) => (
        <Collapsible
          key={group.title}
          open={openGroups[group.title] ?? false}
          onOpenChange={() => toggleGroup(group.title)}
          className="group/collapsible"
        >
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="w-full">
                <div className="flex items-center gap-2">
                  {group.icon && <group.icon className="h-4 w-4" />}
                  <span>{group.title}</span>
                </div>
                <ChevronDownIcon className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenuSub>
                  {group.items.map((item) => {
                    const isActive =
                      pathnameWithoutLocale === item.url ||
                      (item.url !== "/dashboard" &&
                        pathnameWithoutLocale.startsWith(item.url));

                    return (
                      <SidebarMenuSubItem key={item.title}>
                        <SidebarMenuSubButton asChild isActive={isActive}>
                          <Link href={item.url}>
                            {item.icon && <item.icon />}
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      ))}
    </>
  );
}
