"use client";

import { AlertCircle, RotateCcw, Smartphone } from "lucide-react";
import { SectionHeader } from "@/components/home/SectionHeader";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";
import { useProducts } from "@/features/shop/products/hooks/useProducts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function PopularSmartphones() {
  const { data, isPending, isError, refetch } = useProducts({
    page: 1,
    limit: 4,
    sort: "newest",
    category: "phones",
  });

  const products = data?.data ?? [];

  return (
    <section className="py-10">
      <SectionHeader
        title="Popular Smartphones"
        subtitle="Discover the most loved devices by our customers."
        link="/products?category=phones"
      />

      {isPending && (
        <div className="mt-6">
          <ProductGridSkeleton limit={4} />
        </div>
      )}

      {!isPending && isError && (
        <Card className="mt-6 border-destructive/30 bg-destructive/5 shadow-none">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">
                Couldn&apos;t load popular smartphones
              </p>
              <p className="text-xs text-muted-foreground">
                Please check your connection and try again.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="mt-1 gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && products.length === 0 && (
        <Card className="mt-6 border-dashed shadow-none">
          <CardContent className="flex flex-col items-center justify-center gap-2.5 py-10 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Smartphone className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">No smartphones available</p>
              <p className="text-xs text-muted-foreground">
                Check back soon for new smartphone arrivals.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && products.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}