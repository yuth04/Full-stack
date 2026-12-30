"use client";

import { ShoppingCart, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CartLine } from "../hooks/usePosCart";
import { CartItem } from "./CartItem";
import { OrderSummary } from "./OrderSummary";

interface CartPanelProps {
  lines: CartLine[];
  totals: { subtotal: number; discount: number; tax?: number; total: number };
  canApplyDiscount: boolean;
  canCheckout: boolean;
  isPending: boolean;
  onQuantityChange: (item: CartLine, quantity: number) => void;
  onDiscountChange: (item: CartLine, discount: number) => void;
  onRemove: (item: CartLine) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export function CartPanel({
  lines,
  totals,
  canApplyDiscount,
  canCheckout,
  isPending,
  onQuantityChange,
  onDiscountChange,
  onRemove,
  onClear,
  onCheckout,
}: CartPanelProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <div className="flex shrink-0 items-center justify-between border-b px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <ShoppingCart className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Cart</h2>
          <span className="rounded-full bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">
            {lines.length}
          </span>
        </div>
        {lines.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground"
            onClick={onClear}
          >
            Clear
          </Button>
        )}
      </div>

      <div className="shrink-0 border-b px-3.5 py-2.5">
        <div className="flex items-center gap-2 rounded-xl border bg-background p-2.5 text-sm">
          <UserRound className="size-4 text-muted-foreground" />
          <div className="min-w-0">
            <p className="font-medium leading-tight">Walk-in customer</p>
            <p className="text-[11px] text-muted-foreground">
              No account attached
            </p>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {lines.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-10 text-center">
            <div className="flex size-9 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Cart is empty</p>
            <p className="text-xs text-muted-foreground">
              Add a laptop from the catalog to begin.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {lines.map((line) => (
              <CartItem
                key={`${line.productId}:${line.variantId ?? "product"}`}
                line={line}
                canApplyDiscount={canApplyDiscount}
                onQuantityChange={onQuantityChange}
                onDiscountChange={onDiscountChange}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}
      </div>

      <OrderSummary
        totals={totals}
        canCheckout={canCheckout}
        isEmpty={lines.length === 0}
        isPending={isPending}
        onCheckout={onCheckout}
      />
    </div>
  );
}