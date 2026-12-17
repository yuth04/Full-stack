import { Badge } from "@/components/ui/badge";
import type { OrderPaymentStatus } from "../types/order";

const variants: Record<
  OrderPaymentStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  unpaid: "destructive",
  partially_paid: "secondary",
  paid: "default",
  refunded: "outline",
  partially_refunded: "outline",
};

export function PaymentStatusBadge({
  status,
}: {
  status: OrderPaymentStatus;
}) {
  return (
    <Badge variant={variants[status]}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
