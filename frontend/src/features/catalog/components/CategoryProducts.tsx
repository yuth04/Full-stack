"use client";

import { useState } from "react";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { ShopToolbar } from "@/features/shop/products/components/ShopToolbar";
import { useProductListState } from "@/features/shop/products/hooks/useProductListState";
import { useProducts } from "@/features/shop/products/hooks/useProducts";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";
import { ProductErrorState } from "@/features/shop/products/components/ProductErrorState";
import { ProductEmptyState } from "@/features/shop/products/components/ProductEmptyState";
import { ProductPagination } from "@/features/shop/products/components/ProductPagination";

export function CategoryProducts({ categoryId }: { categoryId: number }) {
  const {
    page,
    limit,
    search,
    sort,
    debouncedSearch,
    setPage,
    setSearch,
    setSort,
    reset,
  } = useProductListState();

  const { data, isPending, isError, error, isFetching, refetch } = useProducts({
    page,
    limit,
    search: debouncedSearch,
    sort,
    categoryId,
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
    <div>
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
        onOpenMobileFilters={() => {}}
      />

      <div className="mt-6">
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
  );
}