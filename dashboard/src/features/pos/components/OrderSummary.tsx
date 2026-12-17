"use client";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface OrderSummaryProps {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  canCheckout: boolean;
  isPending: boolean;
  onCheckout: () => void;
}

export function OrderSummary({
  subtotal,
  discount,
  tax,
  total,
  canCheckout,
  isPending,
  onCheckout,
}: OrderSummaryProps) {
  return (
    <div className="space-y-3 border-t pt-4">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Discount</span>
        <span>-{formatCurrency(discount)}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Tax</span>
        <span>{formatCurrency(tax)}</span>
      </div>
      <div className="flex justify-between border-t pt-3 text-base font-semibold">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>
      <Button
        type="button"
        className="w-full"
        disabled={!canCheckout || isPending || total <= 0}
        onClick={onCheckout}
      >
        {isPending ? "Processing…" : "Continue to payment"}
      </Button>
      {!canCheckout && (
        <p className="text-center text-xs text-muted-foreground">
          Your role does not have permission to create orders.
        </p>
      )}
      <p className="text-center text-xs text-muted-foreground">
        Tax is $0.00 because no tax rules are configured.
      </p>
    </div>
  );
}
