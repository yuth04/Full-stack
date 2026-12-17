"use client";

import { CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { OrderPayment } from "../types/order";

interface OrderPaymentHistoryProps {
  payments: OrderPayment[];
  canConfirm: boolean;
  confirmingPaymentId: number | null;
  onConfirm: (paymentId: number) => void;
}

const methodLabels: Record<OrderPayment["paymentMethod"], string> = {
  cash: "Cash",
  qr: "QR payment",
  bank_transfer: "Bank transfer",
  card: "Card",
  other: "Other",
};

export function OrderPaymentHistory({
  payments,
  canConfirm,
  confirmingPaymentId,
  onConfirm,
}: OrderPaymentHistoryProps) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold">Payment history</h2>
      </div>
      {!payments.length ? (
        <p className="p-4 text-sm text-muted-foreground">No payments recorded.</p>
      ) : (
        <div className="divide-y">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{methodLabels[payment.paymentMethod]}</span>
                  <Badge variant={payment.status === "completed" ? "default" : "secondary"}>
                    {payment.status}
                  </Badge>
                  {payment.paymentType === "refund" && (
                    <Badge variant="outline">Refund</Badge>
                  )}
                </div>
                <p className="text-sm">{formatCurrency(payment.amount, payment.currency)}</p>
                {payment.referenceNumber && (
                  <p className="text-xs text-muted-foreground">
                    Reference: {payment.referenceNumber}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {payment.paidAt
                    ? `Paid ${payment.paidAt}`
                    : `Recorded ${payment.createdAt}`}
                  {payment.receiver
                    ? ` · ${payment.receiver.firstName} ${payment.receiver.lastName}`
                    : ""}
                </p>
              </div>
              {payment.status === "pending" && canConfirm && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={confirmingPaymentId === payment.id}
                  onClick={() => onConfirm(payment.id)}
                >
                  {confirmingPaymentId === payment.id ? (
                    <Clock3 className="mr-2 size-4 animate-pulse" />
                  ) : (
                    <CheckCircle2 className="mr-2 size-4" />
                  )}
                  Confirm received
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
