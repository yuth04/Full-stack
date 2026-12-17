import type { OrderStatus } from "../types";

export const STATUS_STYLES: Record<OrderStatus, string> = {
  Delivered: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Shipped: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Processing: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Cancelled: "bg-destructive/10 text-destructive",
};

export const ORDER_FILTERS = [
  "All",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export type OrderFilter = (typeof ORDER_FILTERS)[number];