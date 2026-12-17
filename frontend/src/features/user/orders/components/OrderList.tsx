import type { OrderSummary } from "../types";
import { OrderCard } from "./OrderCard";
import { OrderEmptyState } from "./OrderEmptyState";

export function OrderList({ orders }: { orders: OrderSummary[] }) {
  if (orders.length === 0) return <OrderEmptyState />;

  return (
    <ul className="space-y-2">
      {orders.map((order) => (
        <li key={order.id}>
          <OrderCard order={order} />
        </li>
      ))}
    </ul>
  );
}