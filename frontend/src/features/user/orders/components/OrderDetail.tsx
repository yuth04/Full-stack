import Link from "next/link";
import { ChevronLeft, MapPin, CreditCard } from "lucide-react";
import type { Order } from "../types";
import { STATUS_STYLES } from "../utils/order-status";
import { OrderItems } from "./OrderItems";

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div>
      <Link
        href="/user/orders"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        Back to orders
      </Link>

      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">#{order.id}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Placed on {order.date}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[order.status]}`}
        >
          {order.status}
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <OrderItems items={order.items} total={order.total} />

        <div className="space-y-4">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <MapPin className="size-4 text-muted-foreground" />
              Shipping address
            </h2>
            <p className="text-sm text-muted-foreground">{order.address}</p>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <CreditCard className="size-4 text-muted-foreground" />
              Payment
            </h2>
            <p className="text-sm text-muted-foreground">{order.payment}</p>
          </section>
        </div>
      </div>
    </div>
  );
}