"use client";

import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export interface PosCartTotals {
  subtotal: number;
  discount: number;
  total: number;
  itemCount?: number;
}

interface OrderSummaryProps {
  totals: PosCartTotals;
  canCheckout: boolean;
  isEmpty: boolean;
  isPending: boolean;
  onCheckout: () => void;
}

export function OrderSummary({
  totals,
  canCheckout,
  isEmpty,
  isPending,
  onCheckout,
}: OrderSummaryProps) {
  return (
    <div className="shrink-0 space-y-3 border-t bg-background px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5">
      <div className="space-y-1 text-xs">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span className="font-medium tabular-nums text-foreground">
            {formatCurrency(totals.subtotal)}
          </span>
        </div>

        {totals.discount > 0 && (
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <span>Discount</span>
            <span className="font-medium tabular-nums">
              −{formatCurrency(totals.discount)}
            </span>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t pt-2">
          <span className="text-sm font-semibold">Total</span>
          <span className="text-lg font-bold tabular-nums tracking-tight">
            {formatCurrency(totals.total)}
          </span>
        </div>
      </div>

      <Button
        type="button"
        className="h-10 w-full gap-2 rounded-xl text-sm font-semibold"
        disabled={isEmpty || !canCheckout || isPending}
        onClick={onCheckout}
      >
        <CreditCard className="size-4" />
        {isPending
          ? "Submitting…"
          : isEmpty
            ? "Proceed to payment"
            : `Charge ${formatCurrency(totals.total)}`}
      </Button>

      {!canCheckout && !isEmpty && (
        <p className="text-center text-[11px] text-destructive">
          You don&apos;t have permission to create orders.
        </p>
      )}
    </div>
  );
}