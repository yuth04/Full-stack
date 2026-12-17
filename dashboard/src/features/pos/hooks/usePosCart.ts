"use client";

import * as React from "react";
import type { PosCatalogItem } from "../types/pos";

export interface CartLine extends PosCatalogItem {
  quantity: number;
  discountAmount: number;
}

const lineKey = (item: Pick<PosCatalogItem, "productId" | "variantId">) =>
  `${item.productId}:${item.variantId ?? "product"}`;

export function usePosCart() {
  const [lines, setLines] = React.useState<CartLine[]>([]);

  const addItem = React.useCallback((item: PosCatalogItem) => {
    if (item.availableStock < 1) return;
    setLines((current) => {
      const existing = current.find((line) => lineKey(line) === lineKey(item));
      if (existing) {
        return current.map((line) =>
          lineKey(line) === lineKey(item)
            ? {
                ...line,
                ...item,
                quantity: Math.min(line.quantity + 1, item.availableStock),
              }
            : line,
        );
      }
      return [...current, { ...item, quantity: 1, discountAmount: 0 }];
    });
  }, []);

  const setQuantity = React.useCallback(
    (item: CartLine, quantity: number) => {
      if (!Number.isFinite(quantity) || item.availableStock < 1) return;
      const nextQuantity = Math.max(
        1,
        Math.min(Math.floor(quantity), item.availableStock),
      );
      setLines((current) =>
        current.map((line) =>
          lineKey(line) === lineKey(item)
            ? { ...line, quantity: nextQuantity }
            : line,
        ),
      );
    },
    [],
  );

  const setDiscount = React.useCallback(
    (item: CartLine, discountAmount: number) => {
      if (!Number.isFinite(discountAmount)) return;
      const maximum = Number(item.price) * item.quantity;
      const nextDiscount = Math.max(
        0,
        Math.min(Math.round(discountAmount * 100) / 100, maximum),
      );
      setLines((current) =>
        current.map((line) =>
          lineKey(line) === lineKey(item)
            ? { ...line, discountAmount: nextDiscount }
            : line,
        ),
      );
    },
    [],
  );

  const removeItem = React.useCallback((item: CartLine) => {
    setLines((current) =>
      current.filter((line) => lineKey(line) !== lineKey(item)),
    );
  }, []);

  const clearCart = React.useCallback(() => setLines([]), []);

  const totals = React.useMemo(() => {
    const subtotal = lines.reduce(
      (sum, line) => sum + Number(line.price) * line.quantity,
      0,
    );
    const discount = lines.reduce((sum, line) => sum + line.discountAmount, 0);
    return {
      subtotal,
      discount,
      tax: 0,
      total: Math.max(subtotal - discount, 0),
    };
  }, [lines]);

  return {
    lines,
    totals,
    addItem,
    setQuantity,
    setDiscount,
    removeItem,
    clearCart,
  };
}
