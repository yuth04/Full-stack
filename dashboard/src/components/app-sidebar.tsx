"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

import {
  Store,
  LayoutDashboard,
  Package,
  Tags,
  BadgeCheck,
  ShieldCheck,
  Wrench,
  Boxes,
  ShoppingCart,
  ClipboardList,
  Users,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/features/auth/components/AuthProvider";

const TEAMS = [
  {
    name: "VENDO POS",
    logo: <Store className="size-4" />,
    plan: "Nheung Phearakyuth",
  },
];

const NAV_MAIN = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: <LayoutDashboard />,
    permission: "dashboard.read",
  },
  {
    title: "Point of Sale",
    url: "/pos",
    icon: <ShoppingCart />,
    permission: "pos.use",
  },
  {
    title: "Orders",
    url: "/orders",
    icon: <ClipboardList />,
    permission: "order.read",
  },
  {
    title: "Developer Tools",
    url: "/developer",
    icon: <Wrench />,
    items: [
      {
        title: "Developer Dashboard",
        url: "/developer",
        permission: "dashboard.view",
      },
      {
        title: "System Health",
        url: "/developer/health",
        permission: "system.health.view",
      },
      {
        title: "System Logs",
        url: "/developer/logs",
        permission: "system.logs.view",
      },
      {
        title: "API Monitor",
        url: "/developer/api-monitor",
        permission: "system.api.monitor",
      },
      {
        title: "Database Monitor",
        url: "/developer/database",
        permission: "system.database.monitor",
      },
      {
        title: "Redis & Cache",
        url: "/developer/cache",
        permission: "system.cache.view",
      },
      {
        title: "Application Configuration",
        url: "/developer/config",
        permission: "system.config.view",
      },
      {
        title: "Integrations",
        url: "/developer/integrations",
        permission: "system.integrations.view",
      },
    ],
  },
  {
    title: "Products",
    url: "/products",
    icon: <Package />,
    permission: "product.read",
    items: [
      { title: "All Products", url: "/products", permission: "product.read" },
      {
        title: "Product Variants",
        url: "/products/variants",
        permission: "product_variant.read",
      },
      {
        title: "Specifications",
        url: "/laptop-specifications",
        permission: "specification.read",
      },
    ],
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: <Boxes />,
    permission: "inventory.read",
    items: [
      { title: "Overview", url: "/inventory", permission: "inventory.read" },
    ],
  },
  {
    title: "Categories",
    url: "/categories",
    icon: <Tags />,
    permission: "category.read",
  },
  {
    title: "Brands",
    url: "/brands",
    icon: <BadgeCheck />,
    permission: "brand.read",
  },
  {
    title: "Customers",
    url: "/customers",
    icon: <Users />,
    permission: "customer.read",
  },
  {
    title: "Staff & Users",
    url: "/users",
    icon: <UserCog />,
    permission: "user.read",
  },
  {
    title: "Roles & Permissions",
    url: "/roles",
    icon: <ShieldCheck />,
    permission: "role.read",
  },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const displayName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ");

  const navUser = React.useMemo(
    () => ({
      name: displayName || "VENDO user",
      email: user?.email ?? "",
      avatar: user?.avatar || "/avatars/shadcn.jpg",
    }),
    [displayName, user?.email, user?.avatar],
  );

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={TEAMS} />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={NAV_MAIN} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
