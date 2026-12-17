"use client";

import { useMemo } from "react";
import type { PosCatalogItem } from "../types/pos";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  items: PosCatalogItem[];
  onAdd: (item: PosCatalogItem) => void;
}

export function ProductGrid({ items, onAdd }: ProductGridProps) {
  const products = useMemo(() => {
    const grouped = new Map<number, PosCatalogItem[]>();
    for (const item of items) {
      grouped.set(item.productId, [...(grouped.get(item.productId) ?? []), item]);
    }
    return [...grouped.values()];
  }, [items]);

  if (!products.length) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
        No products match this search in the selected warehouse location.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((variants) => (
        <ProductCard
          key={variants[0].productId}
          variants={variants}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}
