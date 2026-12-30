"use client";

import * as React from "react";
import { Package, RefreshCw, PackagePlus } from "lucide-react";

import { useProducts } from "../hooks/useProducts";
import type { Product } from "../types/product";

import { ProductFormDialog } from "./ProductFormDialog";
import { ProductColumns } from "./ProductColumns";
import { ProductStats } from "./ProductStats";
import { DeleteProductDialog } from "./DeleteProductDialog";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

const LIMIT = 10;

export function ProductListPage() {
  const [page, setPage] = React.useState(1);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [categoryId, setCategoryId] = React.useState<number | undefined>();
  const [brandId, setBrandId] = React.useState<number | undefined>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // State for the delete dialog
  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);
  const { can } = usePermissions();
  const canCreate = can("product.create");
  const canUpdate = can("product.update");
  const canDelete = can("product.delete");

  const { data, isLoading, isError, error, isFetching, refetch } = useProducts(
    page,
    LIMIT,
    true,
    categoryId,
    brandId,
  );
  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const handleAddProduct = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  // Just set the target, the dialog handles the rest
  const handleDeleteClick = (product: Product) => {
    setDeleteTarget(product);
  };

  // Auto open
  React.useEffect(() => {
    if (searchParams.get("action") === "new" && canCreate) {
      setEditing(null);
      setFormOpen(true);
      router.replace(pathname, { scroll: false });
    }
  }, [searchParams, router, pathname, canCreate]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] space-y-6 p-6">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl border bg-muted/40" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <Package className="h-7 w-7 text-destructive" />
        </div>
        <h2 className="text-lg font-semibold">Unable to load products</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {error.message || "Something went wrong while loading your products."}
        </p>
        <button
          onClick={() => refetch()}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage product details here; manage stock in Inventory.
          </p>
        </div>

        {canCreate && (
          <Button onClick={handleAddProduct}>
            <PackagePlus className="mr-2 size-4" />
            Add product
          </Button>
        )}
      </div>

      {/* Statistics */}
      <ProductStats products={products} />

      {/* Products Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">All Products</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              View and manage your product catalog.
            </p>
          </div>
        </div>

        <div className="p-3 sm:p-5">
          <DataTable
            columns={ProductColumns}
            data={products}
            page={pagination?.current_page ?? pagination?.page ?? page}
            totalPages={pagination?.last_page ?? pagination?.totalPages ?? 1}
            onPageChange={setPage}
            isFetching={isFetching}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleEditProduct}
            onDeleteProduct={handleDeleteClick}
            canUpdateProduct={canUpdate}
            canDeleteProduct={canDelete}
            categoryId={categoryId}
            brandId={brandId}
            onCategoryChange={(id) => {
              setCategoryId(id);
              setPage(1);
            }}
            onBrandChange={(id) => {
              setBrandId(id);
              setPage(1);
            }}
          />
        </div>
      </section>

      {/* Product Form Dialog */}
      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteProductDialog
        product={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      />
    </div>
  );
}
