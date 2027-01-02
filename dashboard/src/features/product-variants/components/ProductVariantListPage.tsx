"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useIsMutating } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type FilterFn,
} from "@tanstack/react-table";
import { Boxes, PackageCheck, PackagePlus, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { DeleteProductVariantDialog } from "./DeleteProductVariantDialog";
import { ProductVariantColumns } from "./ProductVariantColumns";
import { ProductVariantFormDialog } from "./ProductVariantFormDialog";
import { useProductVariantPage } from "../hooks/useProductVariants";
import { productVariantMutationKeys } from "../hooks/useProductVariantMutations";
import type { ProductVariant } from "../types/types";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";
import { LoadingOverlay } from "@/components/loading/LoadingOverlay";

const PAGE_SIZE = 10;

interface FilterLoadingOverlayProps {
  label: string;
}

const variantSearch: FilterFn<ProductVariant> = (
  row,
  _columnId,
  filterValue,
) => {
  const search = String(filterValue ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  const variant = row.original;

  return [
    variant.variantName,
    variant.sku,
    variant.product?.productName,
    String(variant.id),
    String(variant.productId),
  ].some((value) => value?.toLowerCase().includes(search));
};

function ProductVariantLoadingState() {
  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={3} />
      <TableSkeleton />
    </main>
  );
}

export function ProductVariantListPage() {
  const router = useRouter();

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);

  const [editingVariant, setEditingVariant] =
    React.useState<ProductVariant | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<ProductVariant | null>(
    null,
  );

  const { can } = usePermissions();

  const canCreate = can("product_variant.create");
  const canUpdate = can("product_variant.update");
  const canDelete = can("product_variant.delete");

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useProductVariantPage(page, PAGE_SIZE);

  const isCreating =
    useIsMutating({ mutationKey: productVariantMutationKeys.create }) > 0;
  const isUpdating =
    useIsMutating({ mutationKey: productVariantMutationKeys.update }) > 0;
  const isDeleting =
    useIsMutating({ mutationKey: productVariantMutationKeys.delete }) > 0;

  const variants = React.useMemo(() => data?.data ?? [], [data?.data]);

  const totalPages = Math.max(
    data?.pagination.last_page ?? data?.pagination.totalPages ?? 1,
    1,
  );

  React.useEffect(() => {
    if (!isPlaceholderData && page > totalPages) {
      setPage(totalPages);
    }
  }, [isPlaceholderData, page, totalPages]);

  const table = useReactTable({
    data: variants,
    columns: ProductVariantColumns,
    state: { globalFilter: search },
    onGlobalFilterChange: setSearch,
    globalFilterFn: variantSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    meta: {
      onViewInventory: (variant: ProductVariant) => {
        router.push(`/inventory?variantId=${variant.id}`);
      },
      onUpdateProductVariant: (variant: ProductVariant) => {
        setEditingVariant(variant);
        setFormOpen(true);
      },
      onDeleteProductVariant: (variant: ProductVariant) =>
        setDeleteTarget(variant),
      canUpdateProductVariant: canUpdate,
      canDeleteProductVariant: canDelete,
    },
  });

  const handleAddVariant = () => {
    setEditingVariant(null);
    setFormOpen(true);
  };

  if (isLoading) {
    return <ProductVariantLoadingState />;
  }

  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <Boxes className="size-7 text-destructive" />
        </div>

        <h1 className="text-lg font-semibold">
          Unable to load product variants
        </h1>

        <p className="max-w-md text-sm text-muted-foreground">
          {error.message || "Something went wrong while loading variants."}
        </p>

        <Button className="mt-2" onClick={() => refetch()}>
          <RefreshCw className="mr-2 size-4" />
          Try again
        </Button>
      </div>
    );
  }

  const activeCount = variants.filter((variant) => variant.isActive).length;

  const inactiveCount = variants.length - activeCount;

  const overlayLabel = isUpdating
    ? "Updating variant..."
    : isCreating
      ? "Creating variant..."
      : isDeleting
        ? "Deleting variant..."
        : null;

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {overlayLabel && <LoadingOverlay label={overlayLabel} />}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">
              Product Variants
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage variant names, SKUs, pricing, and status across your
            products.
          </p>
        </div>

        {canCreate && (
          <Button
            className="bg-blue-600 dark:text-white"
            onClick={handleAddVariant}
          >
            <PackagePlus className="mr-2 size-4" />
            Add variant
          </Button>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total variants</CardTitle>
            <Boxes className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {data?.pagination.total ?? 0}
            </div>
            <CardDescription>Across all products</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Active on this page</CardTitle>
            <PackageCheck className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <CardDescription>Currently available variants</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Inactive on this page</CardTitle>
            <Badge variant="secondary">{inactiveCount}</Badge>
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">{inactiveCount}</div>
            <CardDescription>Not available for sale</CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Product Variants Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">All Variants</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Search this page by variant, SKU, or product.
            </p>
          </div>

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search variants..."
            aria-label="Search variants on this page"
            className="sm:max-w-xs"
          />
        </div>

        <div className="p-3 sm:p-5">
          <div className="overflow-hidden rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={ProductVariantColumns.length}
                      className="h-24 text-center"
                    >
                      {variants.length
                        ? "No variants match your search."
                        : "No product variants yet."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
              {isFetching && (
                <span className="ml-2 opacity-60">· updating...</span>
              )}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1 || isFetching}
              >
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= totalPages || isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Variant Form Dialog */}
      <ProductVariantFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingVariant(null);
        }}
        variant={editingVariant}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteProductVariantDialog
        variant={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      />
    </main>
  );
}
