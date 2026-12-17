"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Package, ArrowRight } from "lucide-react";
import type { OrderSummary } from "../types";
import { STATUS_STYLES } from "../utils/order-status";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function OrderCard({
  order,
  index = 0,
}: {
  order: OrderSummary;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.04, 0.24),
        ease: EASE_60FPS,
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      className="will-change-transform"
    >
      <Link
        href={`/user/orders/${order.id}`}
        className="group flex items-center justify-between gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-primary/10">
            <Package className="size-5 text-muted-foreground transition-colors group-hover:text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-medium">#{order.id}</p>
            <p className="text-xs text-muted-foreground">
              {order.date} · {order.itemCount}{" "}
              {order.itemCount === 1 ? "item" : "items"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[order.status]}`}
          >
            {order.status}
          </span>
          <span className="hidden text-sm font-semibold tabular-nums sm:block">
            {order.total}
          </span>
          <ArrowRight className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-1 group-hover:text-primary" />
        </div>
      </Link>
    </motion.div>
  );
}