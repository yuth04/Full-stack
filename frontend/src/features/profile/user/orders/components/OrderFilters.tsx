"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ORDER_FILTERS, type OrderFilter } from "../utils/order-status";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function OrderFilters({ active }: { active: OrderFilter }) {
  return (
    <div
      role="tablist"
      aria-label="Order status filters"
      className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {ORDER_FILTERS.map((filter, index) => {
        const isActive = filter === active;
        const href =
          filter === "All"
            ? "/user/orders"
            : `/user/orders?status=${filter.toLowerCase()}`;

        return (
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.22,
              delay: index * 0.03,
              ease: EASE_60FPS,
            }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="shrink-0 will-change-transform"
          >
            <Link
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "border-primary/50 text-primary"
                  : "bg-card text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="order-filter-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-primary/10"
                />
              )}
              <span className="relative">{filter}</span>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
