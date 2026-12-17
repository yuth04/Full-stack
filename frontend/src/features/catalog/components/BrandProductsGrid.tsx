"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { PackageSearch, RefreshCw } from "lucide-react";
import { useProducts } from "@/features/shop/products/hooks/useProducts";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function BrandProductsGrid({ brandSlug }: { brandSlug: string }) {
  const { data, isPending, isError, refetch } = useProducts({
    brand: brandSlug,
  });

  // Handles both Product[] and paginated { data: Product[] } responses
  const products = React.useMemo(() => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as { data?: unknown }).data)) {
      return (data as { data: typeof data }).data;
    }
    return [];
  }, [data]);

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-2xl border border-border/60 bg-card p-3 sm:p-4"
          >
            <Skeleton className="mb-4 aspect-square w-full rounded-xl" />
            <Skeleton className="mb-2 h-3 w-16" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="mt-2 h-3 w-3/5" />
            <div className="mt-6 flex items-center justify-between">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="size-9 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_60FPS }}
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center"
      >
        <p className="text-sm font-medium">Couldn&apos;t load products</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Something went wrong while fetching this brand&apos;s catalog.
        </p>
        <Button
          type="button"
          size="sm"
          onClick={() => refetch()}
          className="mt-4 rounded-full px-5"
        >
          <RefreshCw className="mr-1.5 size-3.5" />
          Try again
        </Button>
      </motion.div>
    );
  }

  if (products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_60FPS }}
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center"
      >
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
          <PackageSearch className="size-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">No products available yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Check back soon for new arrivals from this brand.
        </p>
      </motion.div>
    );
  }

  return (
    <section aria-label="Brand products">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground tabular-nums">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {products.length}
          </span>{" "}
          {products.length === 1 ? "product" : "products"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={index < 4}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}