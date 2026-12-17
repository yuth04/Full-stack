import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";
import type { OrderSummary } from "../types";
import { STATUS_STYLES } from "../utils/order-status";

export function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <Link
      href={`/user/orders/${order.id}`}
      className="group flex items-center justify-between gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent"
    >
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Package className="size-5 text-muted-foreground" />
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
        <span className="hidden text-sm font-semibold sm:block">
          {order.total}
        </span>
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  );
}