
import { UserMobileTabs } from "@/features/user/components/UserMobileTabs";
import { OrderFilters } from "@/features/user/orders/components/OrderFilters";
import { OrderList } from "@/features/user/orders/components/OrderList";
import { getOrders } from "@/features/user/orders/data/orders";
import type { OrderFilter } from "@/features/user/orders/utils/order-status";

export const metadata = { title: "Orders" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  const active: OrderFilter =
    status && ["processing", "shipped", "delivered", "cancelled"].includes(status)
      ? ((status.charAt(0).toUpperCase() + status.slice(1)) as OrderFilter)
      : "All";

  const allOrders = await getOrders();
  const orders =
    active === "All"
      ? allOrders
      : allOrders.filter((o) => o.status === active);

  return (
    <div>
      <UserMobileTabs />

      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Order history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track and manage your recent orders.
        </p>
      </header>

      <OrderFilters active={active} />
      <OrderList orders={orders} />
    </div>
  );
}