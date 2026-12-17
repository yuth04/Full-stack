import Link from "next/link";
import { Package } from "lucide-react";

export function OrderEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <Package className="size-6 text-muted-foreground" />
      </div>
      <h2 className="mt-4 text-sm font-semibold">No orders yet</h2>
      <p className="mt-1 max-w-xs text-xs text-muted-foreground">
        When you place an order, it will show up here so you can track its status.
      </p>
      <Link
        href="/products"
        className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Start shopping
      </Link>
    </div>
  );
}