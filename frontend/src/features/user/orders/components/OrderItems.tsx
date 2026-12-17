import { Package } from "lucide-react";
import type { OrderItem } from "../types";

export function OrderItems({
  items,
  total,
}: {
  items: OrderItem[];
  total: string;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 lg:col-span-2">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
        <Package className="size-4 text-muted-foreground" />
        Items
      </h2>

      <ul className="divide-y">
        {items.map((item) => (
          <li
            key={item.name}
            className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Package className="size-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">Qty {item.qty}</p>
              </div>
            </div>
            <span className="text-sm font-medium">{item.price}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t pt-4">
        <span className="text-sm text-muted-foreground">Total</span>
        <span className="text-base font-bold">{total}</span>
      </div>
    </section>
  );
}