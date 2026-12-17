import { notFound } from "next/navigation";
import { OrderDetail } from "@/features/profile/user/orders/components/OrderDetail";
import { getOrderById } from "@/features/profile/user/orders/data/orders";
import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";

export const metadata = { title: "Order details" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();

  return (
    <div>
      <UserMobileTabs />
      <OrderDetail order={order} />
    </div>
  );
}