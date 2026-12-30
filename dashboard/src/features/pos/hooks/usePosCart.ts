"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import type { PosCatalogItem } from "../types/pos";
import { posKeys } from "../lib/query-keys";

export interface CartLine extends PosCatalogItem {
  quantity: number;
  discountAmount: number;
}

const CART_QUERY_KEY = [...posKeys.all, "cart"] as const;

const lineKey = (item: Pick<PosCatalogItem, "productId" | "variantId">) =>
  `${item.productId}:${item.variantId ?? "product"}`;

export function usePosCart() {
  const queryClient = useQueryClient();

  // Read cart state from TanStack Query cache
  const { data: lines = [] } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: () => [] as CartLine[],
    staleTime: Infinity,
    gcTime: Infinity,
    initialData: [] as CartLine[],
  });

  const setLines = React.useCallback(
    (updater: (current: CartLine[]) => CartLine[]) => {
      queryClient.setQueryData<CartLine[]>(CART_QUERY_KEY, (current = []) =>
        updater(current),
      );
    },
    [queryClient],
  );

  const addItem = React.useCallback(
    (item: PosCatalogItem) => {
      if (item.availableStock < 1) {
        toast.add({
          title: "Out of stock",
          description: `${item.productName}${
            item.variantName ? ` (${item.variantName})` : ""
          } is not available.`,
          type: "error",
        });
        return;
      }

      let warned = false;
      setLines((current) => {
        const existing = current.find(
          (line) => lineKey(line) === lineKey(item),
        );
        if (existing) {
          if (existing.quantity >= item.availableStock) {
            warned = true;
            return current;
          }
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

      if (warned) {
        toast.add({
          title: "Insufficient stock",
          description: `Only ${item.availableStock} unit${
            item.availableStock === 1 ? "" : "s"
          } available for ${item.productName}${
            item.variantName ? ` (${item.variantName})` : ""
          }.`,
          type: "error",
        });
      }
    },
    [setLines],
  );

  const setQuantity = React.useCallback(
    (item: CartLine, quantity: number) => {
      if (!Number.isFinite(quantity) || item.availableStock < 1) return;
      const requested = Math.floor(quantity);

      if (requested > item.availableStock) {
        toast.add({
          title: "Insufficient stock",
          description: `Only ${item.availableStock} unit${
            item.availableStock === 1 ? "" : "s"
          } available for ${item.productName}${
            item.variantName ? ` (${item.variantName})` : ""
          }.`,
          type: "error",
        });
      }

      const nextQuantity = Math.max(
        1,
        Math.min(requested, item.availableStock),
      );
      setLines((current) =>
        current.map((line) =>
          lineKey(line) === lineKey(item)
            ? { ...line, quantity: nextQuantity }
            : line,
        ),
      );
    },
    [setLines],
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
    [setLines],
  );

  const removeItem = React.useCallback(
    (item: CartLine) => {
      setLines((current) =>
        current.filter((line) => lineKey(line) !== lineKey(item)),
      );
    },
    [setLines],
  );

  const clearCart = React.useCallback(() => {
    const current = queryClient.getQueryData<CartLine[]>(CART_QUERY_KEY) ?? [];
    if (current.length > 0) {
      const units = current.reduce((sum, l) => sum + l.quantity, 0);
      toast.add({
        title: "Cart cleared",
        description: `${units} item${units === 1 ? "" : "s"} removed from the cart.`,
        type: "success",
      });
    }
    queryClient.setQueryData<CartLine[]>(CART_QUERY_KEY, []);
  }, [queryClient]);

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