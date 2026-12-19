"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Percent, ShieldCheck, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { useProducts } from "@/features/shop/products/hooks/useProducts";
import { useProductListState } from "@/features/shop/products/hooks/useProductListState";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";
import { ProductErrorState } from "@/features/shop/products/components/ProductErrorState";
import { ProductEmptyState } from "@/features/shop/products/components/ProductEmptyState";
import { ProductPagination } from "@/features/shop/products/components/ProductPagination";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export default function DealsPage() {
  const { page, limit, setPage, reset } = useProductListState();

  const { data, isPending, isError, error, refetch } = useProducts({
    page,
    limit,
    sort: "discount",
  });

  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const totalProducts = pagination?.total ?? 0;
  const totalPages = pagination?.total_pages ?? 1;

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-10 lg:pb-12">
      {/* Modern shadcn Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_60FPS }}
        className="relative mb-8 overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-muted/60 via-card to-card p-6 shadow-xs sm:p-10 will-change-transform"
      >
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Badge
              variant="secondary"
              className="mb-3 gap-1.5 rounded-full border border-border/60 px-3 py-1 text-xs font-medium"
            >
              <Flame className="size-3.5 text-primary" />
              Limited Time Offers
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Best Deals &amp; Discounts
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Save on flagship laptops, smartphones, and daily tech
              essentials—curated with verified TechNova pricing.
            </p>

            {/* Feature Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-medium"
              >
                <Percent className="size-3.5 text-primary" />
                Up to 50% Off
              </Badge>
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-medium"
              >
                <Tag className="size-3.5 text-primary" />
                Verified Markdowns
              </Badge>
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-medium"
              >
                <ShieldCheck className="size-3.5 text-primary" />
                Official Warranty
              </Badge>
            </div>
          </div>

          {/* Right Highlight Metric Card */}
          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-border/70 bg-background/85 px-5 py-4 backdrop-blur-xs">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Active Markdowns
              </p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight tabular-nums">
                {isPending ? "—" : totalProducts}
              </p>
            </div>
            <Separator orientation="vertical" className="h-9" />
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/products" />}
              className="rounded-full"
            >
              Full Catalog
              <ArrowRight className="ml-1.5 size-3.5" />
            </Button>
          </div>
        </div>

        {/* Subtle Ambient Glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/8 blur-3xl" />
      </motion.section>

      {/* Toolbar Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.05, ease: EASE_60FPS }}
        className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4 will-change-transform"
      >
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">
            Hot Deals
          </h2>
          {!isPending && (
            <Badge variant="secondary" className="rounded-full tabular-nums">
              {totalProducts} {totalProducts === 1 ? "item" : "items"}
            </Badge>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/products" />}
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          Browse all products
          <ArrowRight className="ml-1.5 size-3.5" />
        </Button>
      </motion.div>

      {/* Loading */}
      {isPending && <ProductGridSkeleton limit={limit} />}

      {/* Error */}
      {isError && (
        <ProductErrorState message={error?.message} onRetry={() => refetch()} />
      )}

      {/* Empty */}
      {!isPending && !isError && products.length === 0 && (
        <ProductEmptyState onClear={reset} />
      )}

      {/* Data Grid */}
      {!isPending && !isError && products.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
            {products.map((product, index) => (
              <div key={product.id} className="relative">
                {page === 1 && index === 0 && (
                  <Badge className="pointer-events-none absolute left-3 top-3 z-20 rounded-full">
                    Best Deal
                  </Badge>
                )}
                <ProductCard
                  product={product}
                  priority={index < 4}
                  index={index}
                />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <ProductPagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
