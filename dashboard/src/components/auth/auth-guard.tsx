"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { PageHeaderSkeleton, StatsGridSkeleton, TableSkeleton } from "../skeletons/PageSkeletons";

const PROTECTED_ROUTES = [
  { path: "/developer/api-monitor", permission: "system.api.monitor" },
  { path: "/developer/integrations", permission: "system.integrations.view" },
  { path: "/developer/database", permission: "system.database.monitor" },
  { path: "/developer/health", permission: "system.health.view" },
  { path: "/developer/logs", permission: "system.logs.view" },
  { path: "/developer/cache", permission: "system.cache.view" },
  { path: "/developer/config", permission: "system.config.view" },
  { path: "/developer", permission: "dashboard.view" },
  { path: "/orders", permission: "order.read" },
  { path: "/pos", permission: "pos.use" },
  { path: "/products/variants", permission: "product_variant.read" },
  { path: "/product-variants", permission: "product_variant.read" },
  { path: "/products", permission: "product.read" },
  { path: "/categories", permission: "category.read" },
  { path: "/brands", permission: "brand.read" },
  { path: "/staff", permission: "user.read" },
  { path: "/roles", permission: "role.read" },
  { path: "/dashboard", permission: "dashboard.read" },
];

const getRoutePermission = (pathname: string) =>
  PROTECTED_ROUTES.find(
    ({ path }) => pathname === path || pathname.startsWith(`${path}/`),
  )?.permission;

const LANDING_ROUTES: ReadonlyArray<readonly [string, string]> = [
  ["dashboard.read", "/dashboard"],
  ["pos.use", "/pos"],
  ["order.read", "/orders"],
  ["dashboard.view", "/developer"],
  ["product.read", "/products"],
  ["category.read", "/categories"],
  ["brand.read", "/brands"],
  ["user.read", "/staff"],
  ["role.read", "/roles"],
];

const getLandingPath = (permissions: string[]) =>
  LANDING_ROUTES.find(([permission]) =>
    permissions.includes(permission),
  )?.[1] ?? "/";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicRoute = pathname === "/login" || pathname === "/register";
  const requiredPermission = getRoutePermission(pathname);
  const isProtectedRoute = requiredPermission !== undefined;
  const isCustomer = user?.role?.name === "customer";
  const hasPermission =
    !requiredPermission ||
    (user?.permissions ?? []).includes(requiredPermission);

  useEffect(() => {
    if (isLoading) return;

    if (!user && isProtectedRoute) {
      router.replace("/login");
      return;
    }

    if (isCustomer && isProtectedRoute) {
      router.replace("/");
      return;
    }

    if (user && isPublicRoute) {
      router.replace(isCustomer ? "/" : getLandingPath(user.permissions));
    }
  }, [
    user,
    isLoading,
    pathname,
    router,
    isPublicRoute,
    isProtectedRoute,
    isCustomer,
  ]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <PageHeaderSkeleton />
        <StatsGridSkeleton />
        <TableSkeleton />
      </div>
    );
  }

  if (!user && isProtectedRoute) return null;
  if (isCustomer && isProtectedRoute) return null;
  if (user && isProtectedRoute && !hasPermission) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Your role does not have permission to view this page.
        </p>
        <Button
          onClick={() => router.replace(getLandingPath(user.permissions))}
        >
          Go to an available page
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
