"use client";

import * as React from "react";
import type { PosCatalogItem } from "../types/pos";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  items: PosCatalogItem[];
  onAdd: (item: PosCatalogItem) => void;
}

export function ProductGrid({ items, onAdd }: ProductGridProps) {
  const grouped = React.useMemo(() => {
    const map = new Map<number, PosCatalogItem[]>();
    for (const item of items) {
      const list = map.get(item.productId) ?? [];
      list.push(item);
      map.set(item.productId, list);
    }
    return Array.from(map.values());
  }, [items]);

  if (!grouped.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
        <p className="text-sm font-medium">No products match your search</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Try a different name, SKU, or category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3 2xl:grid-cols-4">
      {grouped.map((variants) => (
        <ProductCard
          key={variants[0].productId}
          variants={variants}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}