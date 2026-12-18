"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Package, Heart, MapPin, ArrowRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getInitials } from "@/features/auth/utils/get-initials";
import { useWishlistStore } from "@/features/wishlist/store/wishlist.store";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function UserOverview() {
  const [mounted, setMounted] = React.useState(false);
  const { user, isLoading } = useAuth();

  // Live wishlist count from localStorage (Zustand)
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const ordersCount = 0;
  const addressesCount = 0;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoading) {
    return (
      <div>
        <UserMobileTabs />
        <div className="flex min-h-[260px] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const fullName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "Account"
    : "Guest";

  const initials = user
    ? `${getInitials(user.firstName)}${getInitials(user.lastName)}` || "U"
    : "U";

  const roleLabel: string | null = user?.role
  ? typeof user.role === "string"
    ? user.role
    : user.role.name
  : null;
  const stats = [
    {
      label: "Orders",
      value: ordersCount,
      href: "/profile/orders",
      icon: Package,
    },
    {
      label: "Wishlist",
      value: mounted ? wishlistCount : 0,
      href: "/wishlist",
      icon: Heart,
    },
    {
      label: "Addresses",
      value: addressesCount,
      href: "/profile/addresses",
      icon: MapPin,
    },
  ];

  return (
    <div>
      <UserMobileTabs />

      {/* Profile header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_60FPS }}
        className="mb-6 flex items-center gap-4 rounded-2xl border bg-card p-5 will-change-transform"
      >
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.16, ease: EASE_60FPS }}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary will-change-transform"
        >
          {initials}
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-xl font-bold tracking-tight">
              {fullName}
            </h1>
            {roleLabel && (
              <Badge
                variant="secondary"
                className="h-5 rounded-full px-2 text-[11px] font-medium capitalize"
              >
                {roleLabel}
              </Badge>
            )}
          </div>
          <p className="truncate text-sm text-muted-foreground">
            {user?.email ?? "No email provided"}
          </p>
        </div>
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.14, ease: EASE_60FPS }}
          className="hidden shrink-0 sm:block will-change-transform"
        >
          <Link
            href="/user/settings"
            className="inline-block rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
          >
            Edit profile
          </Link>
        </motion.div>
      </motion.section>

      {/* Live Stats */}
      <section className="mb-6 grid grid-cols-3 gap-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: 0.06 + index * 0.05,
                ease: EASE_60FPS,
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="will-change-transform"
            >
              <Link
                href={stat.href}
                className="group block rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </Link>
            </motion.div>
          );
        })}
      </section>

      {/* Recent orders */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2, ease: EASE_60FPS }}
        className="will-change-transform"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent orders</h2>
          <Link
            href="/user/orders"
            className="group flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all{" "}
            <ArrowRight className="size-3 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
          No orders yet. Start exploring our latest gear.
        </div>
      </motion.section>
    </div>
  );
}
