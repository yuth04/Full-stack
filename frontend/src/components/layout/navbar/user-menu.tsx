"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  LogIn,
  UserPlus,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { getInitials } from "@/features/auth/utils/get-initials";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const MENU_ITEMS = [
  { name: "Profile", href: "/profile", icon: User },
  { name: "Orders", href: "/profile/orders", icon: Package },
  // { name: "Wishlist", href: "/wishlist", icon: Heart },
  { name: "Addresses", href: "/profile/addresses", icon: MapPin },
  { name: "Settings", href: "/profile/settings", icon: Settings },
] as const;

export function UserMenu() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const closeTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const { user, isAuthenticated, isLoading } = useAuth();
  const logoutMutation = useLogout();

  const handleEnter = () => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    setOpen(true);
  };

  const handleLeave = () => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
    }
    closeTimeout.current = setTimeout(() => {
      setOpen(false);
    }, 140);
  };

  const handleLogout = () => {
    setOpen(false);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push("/login");
        router.refresh();
      },
    });
  };

  React.useEffect(() => {
    return () => {
      if (closeTimeout.current) {
        clearTimeout(closeTimeout.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        disabled
        aria-label="Loading account"
      >
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </Button>
    );
  }
  const roleLabel: string | null = user?.role
    ? typeof user.role === "string"
      ? user.role
      : user.role.name
    : null;
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <motion.div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        transition={{ duration: 0.14, ease: EASE_60FPS }}
        className="will-change-transform"
      >
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full border border-transparent transition-colors hover:border-border/70 hover:bg-muted/60"
              aria-label="User account"
            >
              {isAuthenticated && user ? (
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/12 text-[11px] font-bold text-primary">
                  {getInitials(user.firstName)}
                  {getInitials(user.lastName)}
                </span>
              ) : (
                <User className="size-5" />
              )}
              <span className="sr-only">User account</span>
            </Button>
          }
        />
      </motion.div>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className="w-64 rounded-2xl border-border/70 bg-popover/95 p-1.5 shadow-lg backdrop-blur-md"
      >
        {isAuthenticated && user ? (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2.5 py-2">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-bold text-primary ring-1 ring-primary/20">
                    {getInitials(user.firstName)}
                    {getInitials(user.lastName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold">
                        {user.firstName} {user.lastName}
                      </p>
                      {roleLabel && (
                        <Badge
                          variant="secondary"
                          className="h-4 rounded-full px-1.5 text-[10px] font-medium capitalize"
                        >
                          {roleLabel}
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.href}
                    onClick={() => setOpen(false)}
                    className="group cursor-pointer rounded-xl px-2.5 py-2 text-sm text-foreground transition-colors duration-150 focus:bg-muted focus:text-foreground data-[highlighted]:bg-muted data-[highlighted]:text-foreground"
                    render={
                      <Link
                        href={item.href}
                        className="flex w-full items-center gap-2.5"
                      />
                    }
                  >
                    <Icon className="size-4 text-muted-foreground transition-colors duration-150 group-hover:text-primary group-data-[highlighted]:text-primary" />
                    <span className="transition-transform duration-150 group-hover:translate-x-0.5 group-data-[highlighted]:translate-x-0.5">
                      {item.name}
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="group cursor-pointer rounded-xl px-2.5 py-2 text-sm text-red-500 transition-colors duration-150 focus:bg-red-500/10 focus:text-red-500 data-[highlighted]:bg-red-500/10 data-[highlighted]:text-red-500"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
            >
              {logoutMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-data-[highlighted]:translate-x-0.5" />
              )}
              <span className="transition-transform duration-150 group-hover:translate-x-0.5 group-data-[highlighted]:translate-x-0.5">
                {logoutMutation.isPending ? "Logging out..." : "Log out"}
              </span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2.5 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">Welcome to TechNova</p>
                    <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                      Sign in to track orders &amp; saved gear
                    </p>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup className="space-y-0.5">
              <DropdownMenuItem
                onClick={() => setOpen(false)}
                className="group cursor-pointer rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors duration-150 focus:bg-muted focus:text-foreground data-[highlighted]:bg-muted data-[highlighted]:text-foreground"
                render={
                  <Link
                    href="/login"
                    className="flex w-full items-center gap-2.5"
                  />
                }
              >
                <LogIn className="size-4 text-muted-foreground transition-colors duration-150 group-hover:text-primary group-data-[highlighted]:text-primary" />
                <span className="transition-transform duration-150 group-hover:translate-x-0.5 group-data-[highlighted]:translate-x-0.5">
                  Sign in
                </span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setOpen(false)}
                className="group cursor-pointer rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors duration-150 focus:bg-muted focus:text-foreground data-[highlighted]:bg-muted data-[highlighted]:text-foreground"
                render={
                  <Link
                    href="/register"
                    className="flex w-full items-center gap-2.5"
                  />
                }
              >
                <UserPlus className="size-4 text-muted-foreground transition-colors duration-150 group-hover:text-primary group-data-[highlighted]:text-primary" />
                <span className="transition-transform duration-150 group-hover:translate-x-0.5 group-data-[highlighted]:translate-x-0.5">
                  Create account
                </span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
