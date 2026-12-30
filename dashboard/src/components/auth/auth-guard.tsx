"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "../skeletons/PageSkeletons";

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

const normalize = (s?: string | null) =>
  (s ?? "").toLowerCase().replace(/[\s_-]+/g, "");

const getLandingPath = (permissions: string[] = [], isSuperAdmin = false) => {
  if (isSuperAdmin) return "/dashboard";
  return (
    LANDING_ROUTES.find(([permission]) =>
      permissions.includes(permission),
    )?.[1] ?? "/dashboard"
  );
};

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const isPublicRoute = pathname === "/login" || pathname === "/register";
  const requiredPermission = getRoutePermission(pathname);
  const isProtectedRoute = requiredPermission !== undefined;

  const roleName = normalize(user?.role?.name);
  const isCustomer = roleName === "customer";
  // Matches "Super Admin", "SUPER_ADMIN", "super_admin", "Super Administrator", etc.
  const isSuperAdmin =
    roleName === "superadmin" || roleName.startsWith("superadmin");

  const permissions = user?.permissions ?? [];
  const hasWildcard = permissions.includes("*") || permissions.includes("all");

  const hasPermission =
    isSuperAdmin ||
    hasWildcard ||
    !requiredPermission ||
    permissions.includes(requiredPermission);

  const landingPath = getLandingPath(permissions, isSuperAdmin);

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
      router.replace(isCustomer ? "/" : landingPath);
    }
  }, [
    user,
    isLoading,
    pathname,
    router,
    isPublicRoute,
    isProtectedRoute,
    isCustomer,
    landingPath,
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

  // Super admin never sees the denied screen
  if (user && isProtectedRoute && !hasPermission && !isSuperAdmin) {
    const handleGoToLanding = () => {
      setIsRedirecting(true);
      router.replace(landingPath);
    };

    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Your role does not have permission to view this page.
        </p>
        <Button onClick={handleGoToLanding} disabled={isRedirecting}>
          {isRedirecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting...
            </>
          ) : (
            "Go to an available page"
          )}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
