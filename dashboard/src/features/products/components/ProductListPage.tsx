"use client";

import * as React from "react";
import { Package, RefreshCw, PackagePlus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useIsMutating } from "@tanstack/react-query";

import type { Product } from "../types/product";

import { ProductFormDialog } from "./ProductFormDialog";
import { ProductColumns } from "./ProductColumns";
import { ProductStats } from "./ProductStats";
import { DeleteProductDialog } from "./DeleteProductDialog";

import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";
import { useProducts } from "../hooks/useProducts";
import { productMutationKeys } from "../hooks/useProductMutations";
import { LoadingOverlay } from "@/components/loading/LoadingOverlay";

const LIMIT = 10;

function ProductLoadingState() {
  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={3} />
      <TableSkeleton />
    </div>
  );
}

interface FilterLoadingOverlayProps {
  label: string;
}

export function ProductListPage() {
  const [page, setPage] = React.useState(1);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [categoryId, setCategoryId] = React.useState<number | undefined>();
  const [brandId, setBrandId] = React.useState<number | undefined>();
  const [isFilterPending, setIsFilterPending] = React.useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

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

  const isCreating =
    useIsMutating({ mutationKey: productMutationKeys.create }) > 0;
  const isUpdating =
    useIsMutating({ mutationKey: productMutationKeys.update }) > 0;
  const isDeleting =
    useIsMutating({ mutationKey: productMutationKeys.delete }) > 0;

  const products = data?.data ?? [];
  const pagination = data?.pagination;

  // Clear the filter modal once the refetch settles
  React.useEffect(() => {
    if (!isFetching) {
      setIsFilterPending(false);
    }
  }, [isFetching]);

  const handleAddProduct = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const handleDeleteClick = (product: Product) => {
    setDeleteTarget(product);
  };

  const handleCategoryChange = (id: number | undefined) => {
    setCategoryId(id);
    setPage(1);
    setIsFilterPending(true);
  };

  const handleBrandChange = (id: number | undefined) => {
    setBrandId(id);
    setPage(1);
    setIsFilterPending(true);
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
    return <ProductLoadingState />;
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

        <Button className="mt-2" onClick={() => refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      </div>
    );
  }

  const showFilterOverlay = isFilterPending && isFetching;
  const overlayLabel = isUpdating
    ? "Updating product..."
    : isCreating
      ? "Creating product..."
      : isDeleting
        ? "Deleting product..."
        : showFilterOverlay
          ? "Filtering products..."
          : null;

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {overlayLabel && <LoadingOverlay label={overlayLabel} />}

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
          <Button
            className="bg-blue-600 dark:text-white"
            onClick={handleAddProduct}
          >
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
            onCategoryChange={handleCategoryChange}
            onBrandChange={handleBrandChange}
          />
        </div>
      </section>

      {/* Product Form Dialog */}
      {formOpen && (
        <ProductFormDialog
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          product={editing}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <DeleteProductDialog
          product={deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        />
      )}
    </div>
  );
}