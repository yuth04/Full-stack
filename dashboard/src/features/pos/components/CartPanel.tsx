"use client";

import { ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomerSelector } from "./CustomerSelector";
import { CartItem } from "./CartItem";
import { OrderSummary } from "./OrderSummary";
import type { CartLine } from "../hooks/usePosCart";
import type { PosCustomer } from "../types/pos";

interface CartPanelProps {
  lines: CartLine[];
  totals: { subtotal: number; discount: number; tax: number; total: number };
  customer: PosCustomer | null;
  canReadCustomers: boolean;
  canApplyDiscount: boolean;
  canCheckout: boolean;
  isPending: boolean;
  onCustomerChange: (customer: PosCustomer | null) => void;
  onQuantityChange: (item: CartLine, quantity: number) => void;
  onDiscountChange: (item: CartLine, discount: number) => void;
  onRemove: (item: CartLine) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export function CartPanel({
  lines,
  totals,
  customer,
  canReadCustomers,
  canApplyDiscount,
  canCheckout,
  isPending,
  onCustomerChange,
  onQuantityChange,
  onDiscountChange,
  onRemove,
  onClear,
  onCheckout,
}: CartPanelProps) {
  const clearWithConfirmation = () => {
    if (window.confirm("Clear all items from the cart?")) onClear();
  };

  return (
    <Card className="h-fit lg:sticky lg:top-20">
      <CardHeader className="flex-row items-center justify-between border-b">
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="size-4" />
          Cart ({lines.reduce((sum, line) => sum + line.quantity, 0)})
        </CardTitle>
        {lines.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearWithConfirmation}
          >
            <Trash2 className="mr-1 size-4" />
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <CustomerSelector
          selected={customer}
          canReadCustomers={canReadCustomers}
          onSelect={onCustomerChange}
        />
        {lines.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <ShoppingCart className="mx-auto mb-2 size-7 text-muted-foreground" />
            <p className="text-sm font-medium">Your cart is empty</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add products to start a sale.
            </p>
          </div>
        ) : (
          <div className="max-h-[45vh] overflow-y-auto pr-1">
            {lines.map((item) => (
              <CartItem
                key={`${item.productId}:${item.variantId ?? "product"}`}
                item={item}
                canApplyDiscount={canApplyDiscount}
                onQuantityChange={onQuantityChange}
                onDiscountChange={onDiscountChange}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}
        <OrderSummary
          {...totals}
          canCheckout={canCheckout && lines.length > 0}
          isPending={isPending}
          onCheckout={onCheckout}
        />
      </CardContent>
    </Card>
  );
}
