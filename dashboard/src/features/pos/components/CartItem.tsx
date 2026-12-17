"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import type { CartLine } from "../hooks/usePosCart";

interface CartItemProps {
  item: CartLine;
  canApplyDiscount: boolean;
  onQuantityChange: (item: CartLine, quantity: number) => void;
  onDiscountChange: (item: CartLine, discount: number) => void;
  onRemove: (item: CartLine) => void;
}

export function CartItem({
  item,
  canApplyDiscount,
  onQuantityChange,
  onDiscountChange,
  onRemove,
}: CartItemProps) {
  const total = Number(item.price) * item.quantity - item.discountAmount;

  return (
    <div className="space-y-3 border-b py-4 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{item.productName}</p>
          {item.variantName && (
            <p className="text-xs text-muted-foreground">{item.variantName}</p>
          )}
          {item.sku && (
            <p className="text-xs text-muted-foreground">SKU {item.sku}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            {formatCurrency(item.price)} each
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${item.productName} from cart`}
          onClick={() => onRemove(item)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Decrease ${item.productName} quantity`}
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item, item.quantity - 1)}
          >
            <Minus className="size-3" />
          </Button>
          <Input
            type="number"
            min={1}
            max={item.availableStock}
            value={item.quantity}
            aria-label={`${item.productName} quantity`}
            className="h-8 w-16 text-center"
            onChange={(event) => {
              const quantity = Number(event.target.value);
              if (Number.isFinite(quantity) && quantity > 0) {
                onQuantityChange(item, quantity);
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Increase ${item.productName} quantity`}
            disabled={item.quantity >= item.availableStock}
            onClick={() => onQuantityChange(item, item.quantity + 1)}
          >
            <Plus className="size-3" />
          </Button>
        </div>
        {canApplyDiscount && (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Discount
            <Input
              type="number"
              min={0}
              max={Number(item.price) * item.quantity}
              step="0.01"
              value={item.discountAmount}
              className="h-8 w-24"
              onChange={(event) =>
                onDiscountChange(item, Number(event.target.value) || 0)
              }
            />
          </label>
        )}
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Line total</span>
        <span className="font-medium">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
