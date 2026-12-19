"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UserRound,
  UserPlus,
  LogIn,
  CircleHelp,
  Phone,
  Package,
  MapPin,
  Settings,
  LogOut,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const GUEST_ACCOUNT_ROUTES = ["/register", "/login", "/help", "/contact"];

const ACCOUNT_MENU_LINKS = [
  { name: "Profile", href: "/profile", icon: UserRound },
  { name: "Orders", href: "/orders", icon: Package },
  { name: "Addresses", href: "/addresses", icon: MapPin },
  { name: "Settings", href: "/settings", icon: Settings },
];

type UserLike = Record<string, unknown> | null | undefined;

function getRoleName(role: unknown): string {
  if (!role) return "";
  if (typeof role === "string") return role;
  if (typeof role === "object" && "name" in role) {
    const name = (role as { name?: unknown }).name;
    return typeof name === "string" ? name : "";
  }
  return "";
}

function getDisplayName(user: UserLike): string {
  if (!user) return "Account";

  if (typeof user.name === "string" && user.name.trim()) {
    return user.name.trim();
  }
  if (typeof user.fullName === "string" && user.fullName.trim()) {
    return user.fullName.trim();
  }
  if (typeof user.username === "string" && user.username.trim()) {
    return user.username.trim();
  }

  const first =
    typeof user.firstName === "string" ? user.firstName.trim() : "";
  const last =
    typeof user.lastName === "string" ? user.lastName.trim() : "";
  const full = [first, last].filter(Boolean).join(" ");
  if (full) return full;

  return "Account";
}

function getDisplayEmail(user: UserLike): string {
  if (!user) return "";
  return typeof user.email === "string" ? user.email : "";
}

function getInitials(name: string, email: string) {
  if (name && name !== "Account") {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }
  return email?.[0]?.toUpperCase() ?? "U";
}

export function isAccountRouteActive(pathname: string): boolean {
  return (
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    GUEST_ACCOUNT_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    )
  );
}

type AccountDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AccountDrawer({ open, onOpenChange }: AccountDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, isAuthenticated, isLoading } = useAuth();
  const logoutMutation = useLogout();

  // Close drawer & remove overlay when resizing to desktop (lg: 1024px)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) onOpenChange(false);
    };

    if (mq.matches) onOpenChange(false);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [onOpenChange]);

  const userRecord = user as UserLike;

  const displayName = getDisplayName(userRecord);
  const displayEmail = getDisplayEmail(userRecord);
  const displayRole = getRoleName(userRecord?.role);
  const initials = getInitials(displayName, displayEmail);

  const handleLogout = () => {
    onOpenChange(false);
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        router.replace("/login");
        router.refresh();
      },
    });
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger
        render={
          <Button variant="secondary" className="hidden">
            Open Account
          </Button>
        }
      />

      <DrawerContent className="w-screen lg:hidden max-w-none max-h-[85dvh] rounded-t-[28px] border-border/60 bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-4">
        <DrawerDescription className="sr-only">
          {isAuthenticated
            ? "Manage your account, orders, addresses, and settings."
            : "Sign in, create an account, or access support options."}
        </DrawerDescription>

        {isLoading ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 border-b border-border/60 pb-4">
              <div className="size-12 shrink-0 animate-pulse rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-48 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
          </div>
        ) : isAuthenticated ? (
          <>
            <DrawerHeader className="p-0 pb-4">
              <div className="flex items-center gap-3 border-b border-border/60 pb-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
                  {initials}
                </div>

                <div className="min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <DrawerTitle className="truncate text-base font-bold leading-tight">
                      {displayName}
                    </DrawerTitle>
                    {displayRole ? (
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {displayRole}
                      </span>
                    ) : null}
                  </div>
                  {displayEmail ? (
                    <p className="truncate text-sm text-muted-foreground">
                      {displayEmail}
                    </p>
                  ) : null}
                </div>
              </div>
            </DrawerHeader>

            <div className="flex-1 space-y-1">
              {ACCOUNT_MENU_LINKS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium transition-colors hover:bg-muted",
                      active && "bg-muted",
                    )}
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    {item.name}
                  </Link>
                );
              })}
            </div>

            <DrawerFooter className="border-t border-border/60 p-0 pt-3">
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="w-full justify-start gap-3 px-2 text-red-600 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
              >
                <LogOut className="size-4" />
                {logoutMutation.isPending ? "Logging out..." : "Log out"}
              </Button>
            </DrawerFooter>
          </>
        ) : (
          <>
            <DrawerHeader className="p-0 pb-6">
              <div className="flex items-center gap-2">
                <span className="h-5 w-1 rounded-full bg-primary" />
                <DrawerTitle className="text-sm font-bold tracking-wider">
                  ACCOUNT
                </DrawerTitle>
              </div>
            </DrawerHeader>

            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary/5 text-muted-foreground">
                <UserRound className="size-9 stroke-[1.4]" />
              </div>

              <h2 className="text-xl font-bold tracking-tight">
                Welcome to TechNova
              </h2>

              <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-muted-foreground">
                Sign in to track orders, manage your wishlist, and enjoy a
                better shopping experience.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                href="/register"
                onClick={() => onOpenChange(false)}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold transition-colors hover:bg-muted"
              >
                <UserPlus className="size-4" />
                Create Account
              </Link>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">OR</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <Link
                href="/login"
                onClick={() => onOpenChange(false)}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98]"
              >
                <LogIn className="size-4" />
                Sign In
              </Link>
            </div>

            <div className="mt-6 border-t border-border/60 pt-5">
              <p className="mb-4 text-[11px] font-semibold tracking-[0.15em] text-muted-foreground">
                SUPPORT
              </p>

              <div className="space-y-1">
                <Link
                  href="/help"
                  onClick={() => onOpenChange(false)}
                  className="flex items-center gap-3 rounded-lg px-1 py-3 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <CircleHelp className="size-4 text-muted-foreground" />
                  Help Center
                </Link>

                <Link
                  href="/contact"
                  onClick={() => onOpenChange(false)}
                  className="flex items-center gap-3 rounded-lg px-1 py-3 text-sm font-medium transition-colors hover:bg-muted mb-6"
                >
                  <Phone className="size-4 text-muted-foreground" />
                  Contact Us
                </Link>
              </div>
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}