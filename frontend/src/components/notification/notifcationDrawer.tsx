"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  Bell,
  CheckCheck,
  Package,
  MessageSquare,
  RotateCcw,
  Tag,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useMobile";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

type NotificationType = "order" | "support" | "return" | "promo";
type NotificationGroup = "Today" | "Earlier";

interface NotificationItem {
  id: string;
  type: NotificationType;
  group: NotificationGroup;
  title: string;
  description: string;
  time: string;
  read: boolean;
  href: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    type: "order",
    group: "Today",
    title: "Order #TN-10492 shipped",
    description:
      "Your package is in transit with carrier tracking and arrives Tuesday.",
    time: "5 min ago",
    read: false,
    href: "/profile/orders",
  },
  {
    id: "notif-2",
    type: "support",
    group: "Today",
    title: "New reply from TechNova Support",
    description:
      "We've updated your warranty coverage details on your recent ticket.",
    time: "42 min ago",
    read: false,
    href: "/contact/livechat",
  },
  {
    id: "notif-3",
    type: "return",
    group: "Today",
    title: "Return approved",
    description: "Your refund for #TN-10318 is being processed to your card.",
    time: "2 hours ago",
    read: false,
    href: "/profile/orders",
  },
  {
    id: "notif-4",
    type: "promo",
    group: "Earlier",
    title: "Price drop on saved item",
    description: "An item in your wishlist is now 15% off for a limited time.",
    time: "Yesterday",
    read: true,
    href: "/products",
  },
];

const TYPE_ICONS: Record<NotificationType, typeof Package> = {
  order: Package,
  support: MessageSquare,
  return: RotateCcw,
  promo: Tag,
};

export function NotificationDrawer() {
  const [open, setOpen] = React.useState(false);
  const [contentReady, setContentReady] = React.useState(false);
  const [tab, setTab] = React.useState<"all" | "unread">("all");
  const [items, setItems] = React.useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const isMobile = useIsMobile();

  const totalCount = items.length;
  const unreadCount = React.useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const visibleItems = React.useMemo(
    () => (tab === "unread" ? items.filter((item) => !item.read) : items),
    [items, tab],
  );

  const groupedItems = React.useMemo(() => {
    const groups: { label: NotificationGroup; entries: NotificationItem[] }[] =
      [];
    for (const label of ["Today", "Earlier"] as const) {
      const entries = visibleItems.filter((item) => item.group === label);
      if (entries.length > 0) groups.push({ label, entries });
    }
    return groups;
  }, [visibleItems]);

  const markAsRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  const markAllAsRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const clearAllNotifications = () => {
    setItems([]);
  };

  // Defer heavy list mount by 1 frame so drawer slide-in stays locked to 60fps
  React.useEffect(() => {
    if (!open) {
      setContentReady(false);
      return;
    }
    const raf = requestAnimationFrame(() => setContentReady(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Compositor-friendly scroll lock (avoids position:fixed reflow & scroll jump)
  React.useEffect(() => {
    if (!open) return;

    const { documentElement, body } = document;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <Drawer
        open={open}
        onOpenChange={setOpen}
        showSwipeHandle={isMobile}
        swipeDirection={isMobile ? "down" : "right"}
      >
        <DrawerTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={
                unreadCount > 0
                  ? `Notifications (${unreadCount} unread)`
                  : "Notifications"
              }
              className="relative size-10 rounded-xl"
            >
              <Bell className="size-5" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.16, ease: [...EASE_60FPS] }}
                    className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background will-change-transform"
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          }
        />

        <DrawerContent
          className={cn(
            "flex flex-col gap-0 overflow-hidden p-0 will-change-transform",
            isMobile
              ? "h-[85dvh] max-h-[85dvh] w-full max-w-none rounded-t-[28px]"
              : "h-dvh max-h-dvh w-full max-w-md rounded-none border-l sm:mx-auto sm:rounded-2xl",
          )}
        >
          {/* Header */}
          <DrawerHeader className="shrink-0 space-y-3 border-b px-5 pb-4 pt-5 text-left">
            <div className="flex items-center justify-between gap-2">
              <DrawerTitle className="text-lg font-semibold tracking-tight">
                Notifications
              </DrawerTitle>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="h-8 gap-1.5 rounded-lg px-2.5 text-xs font-normal text-muted-foreground hover:text-foreground"
                  >
                    <CheckCheck className="size-3.5" />
                    Mark all as read
                  </Button>
                )}
                <DrawerClose
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Close notifications"
                      className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-4" />
                    </Button>
                  }
                />
              </div>
            </div>

            <DrawerDescription className="sr-only">
              Order updates, support replies, and account alerts.
            </DrawerDescription>

            {/* Segmented filter pills */}
            <div className="inline-flex w-fit items-center rounded-xl bg-muted/70 p-1">
              <button
                type="button"
                onClick={() => setTab("all")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                  tab === "all"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>All</span>
                <span className="text-[11px] opacity-70">{totalCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("unread")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                  tab === "unread"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>Unread</span>
                <span className="text-[11px] opacity-70">{unreadCount}</span>
              </button>
            </div>
          </DrawerHeader>

          {/* Scrollable flat rows with date section headers */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y [contain:strict]">
            {!contentReady ? null : groupedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Bell className="size-5" />
                </div>
                <p className="text-sm font-medium">No notifications</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tab === "unread"
                    ? "You have no unread updates right now."
                    : "Order and support updates will appear here."}
                </p>
              </div>
            ) : (
              groupedItems.map((group) => (
                <div key={group.label}>
                  <div className="border-b bg-muted/30 px-5 py-2 text-xs font-medium text-muted-foreground">
                    {group.label}
                  </div>
                  <div className="divide-y">
                    {group.entries.map((item, index) => {
                      const Icon = TYPE_ICONS[item.type];
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, translateY: 6 }}
                          animate={{ opacity: 1, translateY: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: Math.min(index * 0.03, 0.15),
                            ease: [...EASE_60FPS],
                          }}
                          className="relative flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-muted/30"
                        >
                          {!item.read && (
                            <span
                              aria-hidden="true"
                              className="mt-4 size-2 shrink-0 rounded-full bg-foreground"
                            />
                          )}

                          <Link
                            href={item.href}
                            onClick={() => {
                              markAsRead(item.id);
                              setOpen(false);
                            }}
                            className={cn(
                              "flex min-w-0 flex-1 items-start gap-3.5",
                              item.read && "pl-[18px]",
                            )}
                          >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                              <Icon className="size-5" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-sm font-semibold leading-snug text-foreground">
                                {item.title}
                              </p>
                              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                {item.description}
                              </p>
                              <p className="pt-0.5 text-[11px] text-muted-foreground">
                                {item.time}
                              </p>
                            </div>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <DrawerFooter className="shrink-0 border-t px-5 py-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={items.length === 0}
              onClick={clearAllNotifications}
              className="w-full rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Clear all notifications
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </MotionConfig>
  );
}
