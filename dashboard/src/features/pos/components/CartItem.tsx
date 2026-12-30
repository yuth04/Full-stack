"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import type { CartLine } from "../hooks/usePosCart";

interface CartItemProps {
  line: CartLine;
  canApplyDiscount: boolean;
  onQuantityChange: (item: CartLine, quantity: number) => void;
  onDiscountChange: (item: CartLine, discount: number) => void;
  onRemove: (item: CartLine) => void;
}

export function CartItem({
  line,
  canApplyDiscount,
  onQuantityChange,
  onDiscountChange,
  onRemove,
}: CartItemProps) {
  const unit = Number(line.price);
  const lineSubtotal = unit * line.quantity - line.discountAmount;
  const maxQty = Math.max(1, line.availableStock);
  const atMax = line.quantity >= maxQty;

  const handleIncrease = () => {
    if (atMax) {
      toast.add({
        title: "Insufficient stock",
        description: `Only ${line.availableStock} unit${
          line.availableStock === 1 ? "" : "s"
        } available for ${line.productName}${
          line.variantName ? ` (${line.variantName})` : ""
        }.`,
        type: "warning",
      });
      return;
    }
    onQuantityChange(line, line.quantity + 1);
  };

  return (
    <div className="p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{line.productName}</p>
          {line.variantName && (
            <p className="truncate text-xs text-muted-foreground">
              {line.variantName}
            </p>
          )}
          {line.sku && (
            <p className="truncate text-[10px] text-muted-foreground">
              SKU {line.sku}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Remove item"
          className="shrink-0 text-muted-foreground hover:text-destructive"
          onClick={() => onRemove(line)}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-md border">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-7 rounded-r-none"
            aria-label="Decrease quantity"
            disabled={line.quantity <= 1}
            onClick={() => onQuantityChange(line, line.quantity - 1)}
          >
            <Minus className="size-3" />
          </Button>
          <span className="w-8 text-center text-xs font-medium tabular-nums">
            {line.quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-7 rounded-l-none"
            aria-label={
              atMax
                ? `Only ${line.availableStock} in stock`
                : "Increase quantity"
            }
            onClick={handleIncrease}
          >
            <Plus className="size-3" />
          </Button>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold tabular-nums">
            {formatCurrency(lineSubtotal)}
          </p>
          <p className="text-[10px] text-muted-foreground tabular-nums">
            {line.quantity} × {formatCurrency(unit)}
          </p>
        </div>
      </div>

      {canApplyDiscount && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">Discount</span>
          <Input
            type="number"
            min={0}
            max={unit * line.quantity}
            step="0.01"
            value={line.discountAmount || ""}
            onChange={(event) =>
              onDiscountChange(
                line,
                Math.max(0, Number(event.target.value) || 0),
              )
            }
            className="h-7 w-24 text-xs tabular-nums"
            aria-label="Line discount"
          />
        </div>
      )}
    </div>
  );
}