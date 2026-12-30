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

const data = {
  teams: [
    {
      name: "VENDO POS",
      logo: <Store className="size-4" />,
      plan: "Nheung Phearakyuth",
    },
  ],

  navMain: [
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
          url: "/",
          permission: "dashboard.view",
        },
        {
          title: "System Health",
          url: "/health",
          permission: "system.health.view",
        },
        { title: "System Logs", url: "/logs", permission: "system.logs.view" },
        {
          title: "API Monitor",
          url: "/api-monitor",
          permission: "system.api.monitor",
        },
        {
          title: "Database Monitor",
          url: "/database",
          permission: "system.database.monitor",
        },
        {
          title: "Redis & Cache",
          url: "/cache",
          permission: "system.cache.view",
        },
        {
          title: "Application Configuration",
          url: "/config",
          permission: "system.config.view",
        },
        {
          title: "Integrations",
          url: "/integrations",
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
        { title: "All Products", url: "/", permission: "product.read" },
        {
          title: "Product Variants",
          url: "/products/variants",
          permission: "product_variant.read",
        },
      ],
    },
    {
      title: "Inventory",
      url: "/inventory",
      icon: <Boxes />,
      permission: "inventory.read",
      items: [{ title: "Overview", url: "/", permission: "inventory.read" }],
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
  ],
};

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
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
