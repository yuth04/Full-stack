"use client";

import { useState } from "react";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { MobileFilterDrawer } from "@/components/shop/MobileFilterDrawer";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { ShopToolbar } from "@/features/shop/products/components/ShopToolbar";
import { useProductListState } from "@/features/shop/products/hooks/useProductListState";
import { useProducts } from "@/features/shop/products/hooks/useProducts";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";
import { ProductErrorState } from "@/features/shop/products/components/ProductErrorState";
import { ProductEmptyState } from "@/features/shop/products/components/ProductEmptyState";
import { ProductPagination } from "@/features/shop/products/components/ProductPagination";

const PRICE_RANGES: Record<string, { min?: number; max?: number }> = {
  "0-500": { min: 0, max: 500 },
  "500-1000": { min: 500, max: 1000 },
  "1000+": { min: 1000 },
};

export default function ProductPage() {
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const {
    page,
    limit,
    search,
    sort,
    debouncedSearch,
    category,
    brand,
    price,
    setPage,
    setSearch,
    setSort,
    setCategory,
    setBrand,
    setPrice,
    reset,
  } = useProductListState();
  const range = PRICE_RANGES[price];

  const { data, isPending, isError, error, isFetching, refetch } = useProducts({
    page,
    limit,
    search: debouncedSearch,
    sort,
    category,
    brand,
    minPrice: range?.min,
    maxPrice: range?.max,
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
    <div className="min-h-screen bg-gray-50 pb-16 dark:bg-gray-950">
      <main className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <ShopToolbar
          totalProducts={totalProducts}
          currentPage={page}
          limit={limit}
          search={search}
          sort={sort}
          onSearchChange={setSearch}
          onSortChange={(value) => {
            setSort(value);
            setPage(1);
          }}
          onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
        />

        <div className="flex gap-10">
          <FilterSidebar
            category={category}
            brand={brand}
            price={price}
            onCategoryChange={setCategory}
            onBrandChange={setBrand}
            onPriceChange={setPrice}
          />

          <div className="min-w-0 flex-1">
            {isPending && <ProductGridSkeleton limit={limit} />}

            {isError && (
              <ProductErrorState
                message={error?.message}
                onRetry={() => refetch()}
              />
            )}

            {!isPending && !isError && (
              <>
                {isFetching && (
                  <p className="mb-4 text-sm text-muted-foreground">
                    Updating products...
                  </p>
                )}

                {products.length === 0 ? (
                  <ProductEmptyState onClear={reset} />
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <ProductPagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        category={category}
        brand={brand}
        price={price}
        onCategoryChange={setCategory}
        onBrandChange={setBrand}
        onPriceChange={setPrice}
        onClear={reset}
      />
    </div>
  );
}
