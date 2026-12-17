import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "../types/order";

const variants: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  processing: "outline",
  completed: "default",
  cancelled: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={variants[status]}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
