"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { USER_NAV } from "@/features/profile/user/config/nav";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const MOBILE_TAB_HREFS = new Set([
  "/profile",
  "/profile/orders",
  "/profile/payments",
  "/profile/notifications",
  "/profile/settings",
]);

export function UserMobileTabs() {
  const pathname = usePathname();
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const activeItemRef = React.useRef<HTMLAnchorElement | null>(null);

  const tabs = React.useMemo(
    () => USER_NAV.filter((item) => MOBILE_TAB_HREFS.has(item.href)),
    [],
  );

  const isActive = React.useCallback(
    (href: string) =>
      href === "/profile"
        ? pathname === "/profile"
        : pathname === href || pathname.startsWith(`${href}/`),
    [pathname],
  );

  React.useEffect(() => {
    const container = scrollContainerRef.current;
    const activeEl = activeItemRef.current;
    if (!container || !activeEl) return;

    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [pathname]);

  return (
    <motion.nav
      aria-label="User section tabs"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE_60FPS }}
      className="relative -mx-4 mb-6 lg:hidden will-change-transform"
    >
      {/* Subtle right edge fade to signal horizontal scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent"
      />

      <div
        ref={scrollContainerRef}
        className="flex items-center gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="tablist"
          className="inline-flex items-center gap-1 rounded-2xl border bg-muted/60 p-1 backdrop-blur-xs"
        >
          {tabs.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: index * 0.03,
                  ease: EASE_60FPS,
                }}
                whileTap={{ scale: 0.96 }}
                className="shrink-0 will-change-transform"
              >
                <Link
                  ref={active ? activeItemRef : undefined}
                  href={item.href}
                  role="tab"
                  aria-selected={active}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="user-mobile-segmented-pill"
                      transition={{
                        type: "spring",
                        stiffness: 440,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-xl border border-border/80 bg-card shadow-2xs"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 size-3.5 shrink-0 transition-colors",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                  <span className="relative z-10 whitespace-nowrap">
                    {item.name}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}