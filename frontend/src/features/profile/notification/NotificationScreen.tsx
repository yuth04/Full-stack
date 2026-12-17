"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Package,
  Tag,
  ShieldCheck,
  CheckCheck,
  Trash2,
  ArrowLeft,
  Circle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";

type NotificationType = "order" | "promo" | "security";
type NotificationFilter = "all" | "unread" | NotificationType;

interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  href?: string;
}

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const FILTER_OPTIONS: { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "order", label: "Orders" },
  { id: "promo", label: "Promos" },
  { id: "security", label: "Security" },
];

const TYPE_META: Record<
  NotificationType,
  { icon: React.ElementType; className: string }
> = {
  order: {
    icon: Package,
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  promo: {
    icon: Tag,
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  security: {
    icon: ShieldCheck,
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-1",
    type: "order",
    title: "Order #1042 shipped",
    message: "Your package is on the way via local courier in Phnom Penh.",
    time: "12m ago",
    read: false,
    href: "/user/orders",
  },
  {
    id: "n-2",
    type: "promo",
    title: "Weekend flash sale — up to 20% off",
    message: "Save on selected accessories and audio gear until Sunday.",
    time: "2h ago",
    read: false,
    href: "/products",
  },
  {
    id: "n-3",
    type: "security",
    title: "New sign-in detected",
    message: "Your account was signed in from a Windows PC browser.",
    time: "1d ago",
    read: true,
    href: "/user/settings",
  },
  {
    id: "n-4",
    type: "order",
    title: "Payment confirmed",
    message: "Bakong KHQR payment for order #1042 was verified successfully.",
    time: "1d ago",
    read: true,
    href: "/user/orders",
  },
];

export default function UserNotificationsPage() {
  const [filter, setFilter] = React.useState<NotificationFilter>("all");
  const [items, setItems] = React.useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );

  const unreadCount = items.filter((n) => !n.read).length;

  const filteredItems = items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "unread") return !item.read;
    return item.type === filter;
  });

  const handleMarkAsRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    toast.add({
      title: "All caught up",
      description: "All notifications marked as read.",
      type: "success",
    });
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.add({
      title: "Notification removed",
      type: "info",
    });
  };

  const handleClearAll = () => {
    setItems([]);
    toast.add({
      title: "Notifications cleared",
      type: "info",
    });
  };

  return (
    <div>
      <UserMobileTabs />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_60FPS }}
        className="mb-6 flex flex-wrap items-center justify-between gap-4 will-change-transform"
      >
        <div>
          <Link
            href="/user"
            className="mb-1.5 inline-flex items-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="mr-1.5 size-3.5" />
            Back to account
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight">Notifications</h1>
            {unreadCount > 0 && (
              <Badge
                variant="secondary"
                className="h-5 rounded-full px-2 text-[11px] font-medium tabular-nums"
              >
                {unreadCount} new
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Order updates, promotions, and account security alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <motion.div whileTap={{ scale: 0.96 }}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
                className="rounded-xl"
              >
                <CheckCheck className="mr-1.5 size-3.5" />
                Mark all read
              </Button>
            </motion.div>
          )}
          {items.length > 0 && (
            <motion.div whileTap={{ scale: 0.96 }}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Clear all
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Filter Pills */}
      <div
        role="tablist"
        aria-label="Notification filters"
        className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {FILTER_OPTIONS.map((opt, index) => {
          const isActive = filter === opt.id;
          return (
            <motion.button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: index * 0.03,
                ease: EASE_60FPS,
              }}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setFilter(opt.id)}
              className={`relative shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors will-change-transform ${
                isActive
                  ? "border-primary/50 text-primary"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="notification-filter-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-primary/10"
                />
              )}
              <span className="relative">{opt.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Notification List */}
      {filteredItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.24, ease: EASE_60FPS }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center"
        >
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Bell className="size-5" />
          </div>
          <h2 className="text-sm font-semibold">No notifications</h2>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            {filter === "all"
              ? "You're all caught up. New updates will appear here."
              : `No ${filter} notifications right now.`}
          </p>
        </motion.div>
      ) : (
        <ul className="space-y-2.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredItems.map((item, index) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;

              return (
                <motion.li
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -12, scale: 0.96 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(index * 0.03, 0.18),
                    ease: EASE_60FPS,
                  }}
                  className={`group flex items-start gap-3.5 rounded-2xl border p-4 transition-colors will-change-transform ${
                    item.read
                      ? "bg-card hover:bg-accent/40"
                      : "border-primary/30 bg-primary/[0.03] hover:bg-primary/[0.05]"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${meta.className}`}
                  >
                    <Icon className="size-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {!item.read && (
                          <Circle className="size-2 shrink-0 fill-primary text-primary" />
                        )}
                        {item.href ? (
                          <Link
                            href={item.href}
                            onClick={() => handleMarkAsRead(item.id)}
                            className="text-sm font-semibold hover:underline"
                          >
                            {item.title}
                          </Link>
                        ) : (
                          <p className="text-sm font-semibold">{item.title}</p>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                        {item.time}
                      </span>
                    </div>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>

                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(item.id)}
                        className="mt-2 text-[11px] font-medium text-primary hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>

                  <motion.div whileTap={{ scale: 0.9 }}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(item.id)}
                      aria-label="Remove notification"
                      className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </motion.div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
