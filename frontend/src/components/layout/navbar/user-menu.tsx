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
  Sparkles,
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
  { name: "Profile", href: "/user", icon: User },
  { name: "Orders", href: "/user/orders", icon: Package },
  { name: "Wishlist", href: "/user/wishlist", icon: Heart },
  { name: "Addresses", href: "/user/addresses", icon: MapPin },
  { name: "Settings", href: "/user/settings", icon: Settings },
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
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    closeTimeout.current = setTimeout(() => setOpen(false), 140);
  };

  const handleLogout = () => {
    setOpen(false);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push("/");
        router.refresh();
      },
    });
  };

  React.useEffect(() => {
    return () => {
      if (closeTimeout.current) clearTimeout(closeTimeout.current);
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

  return (
    <div onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          render={
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.14, ease: EASE_60FPS }}
              className="will-change-transform"
            >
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
            </motion.div>
          }
        />

        <DropdownMenuContent
          align="end"
          sideOffset={8}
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
                        <Badge
                          variant="secondary"
                          className="h-4 rounded-full px-1.5 text-[10px] font-medium"
                        >
                          {/* {user.role} */}
                        </Badge>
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
                      render={
                        <Link
                          href={item.href}
                          className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-[color,background-color,transform] duration-150 hover:translate-x-0.5"
                        />
                      }
                    >
                      <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                      <span>{item.name}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="cursor-pointer rounded-xl px-2.5 py-2 text-red-500 transition-colors focus:bg-red-500/10 focus:text-red-500"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <LogOut className="size-4" />
                )}
                <span>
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
                      <p className="text-sm font-semibold">Welcome to AERO</p>
                      <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                        Sign in to track orders &amp; saved gear
                      </p>
                    </div>
                    {/* <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" /> */}
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup className="space-y-0.5">
                <DropdownMenuItem
                  onClick={() => setOpen(false)}
                  render={
                    <Link
                      href="/login"
                      className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-[color,background-color,transform] duration-150 hover:translate-x-0.5"
                    />
                  }
                >
                  <LogIn className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  <span>Sign in</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setOpen(false)}
                  render={
                    <Link
                      href="/register"
                      className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-[color,background-color,transform] duration-150 hover:translate-x-0.5"
                    />
                  }
                >
                  <UserPlus className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  <span>Create account</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
