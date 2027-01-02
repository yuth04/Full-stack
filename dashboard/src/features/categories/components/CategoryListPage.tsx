"use client";

import * as React from "react";
import { useIsMutating } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { PackagePlus, RefreshCw, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";

import { CategoryColumns } from "./CategoryColumns";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";
import { useCategoryList } from "../hooks/useCategory";
import { categoryMutationKeys } from "../hooks/useCategoryMutations";
import type { Category } from "../types/category.type";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { CategoryStatsCards } from "./CategoryStatsCard";
import { LoadingOverlay } from "@/components/loading/LoadingOverlay";

const PAGE_SIZE = 10;

function CategoryTableLoadingState() {
  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={3} />
      <TableSkeleton />
    </main>
  );
}

export function CategoryListPage() {
  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [isFilterPending, setIsFilterPending] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);

  const [editingCategory, setEditingCategory] = React.useState<Category | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);

  const { can } = usePermissions();

  const canCreate = can("category.create");
  const canUpdate = can("category.update");
  const canDelete = can("category.delete");

  // Debounce category search
  React.useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;

    setIsFilterPending(true);
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(trimmed);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  // Fetch categories
  const { data, isLoading, isError, error, isFetching, refetch } =
    useCategoryList(page, PAGE_SIZE, search);

  const isCreating =
    useIsMutating({ mutationKey: categoryMutationKeys.create }) > 0;
  const isUpdating =
    useIsMutating({ mutationKey: categoryMutationKeys.update }) > 0;
  const isDeleting =
    useIsMutating({ mutationKey: categoryMutationKeys.delete }) > 0;

  React.useEffect(() => {
    if (!isFetching) {
      setIsFilterPending(false);
    }
  }, [isFetching]);

  const categories = data?.data ?? [];

  const totalPages = Math.max(data?.pagination.last_page ?? 1, 1);

  React.useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  // Category table
  const table = useReactTable({
    data: categories,
    columns: CategoryColumns,
    getCoreRowModel: getCoreRowModel(),

    meta: {
      onUpdateCategory: (category: Category) => {
        setEditingCategory(category);
        setFormOpen(true);
      },

      onDeleteCategory: (category: Category) => {
        setDeleteTarget(category);
      },

      canUpdateCategory: canUpdate,
      canDeleteCategory: canDelete,
    },
  });

  // Open create category dialog
  const handleAddCategory = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  // Loading state
  if (isLoading) {
    return <CategoryTableLoadingState />;
  }

  // Error state
  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <Tags className="size-7 text-destructive" />
        </div>

        <h1 className="text-lg font-semibold">Unable to load categories</h1>

        <p className="max-w-md text-sm text-muted-foreground">
          {error.message ||
            "Something went wrong while loading your categories."}
        </p>

        <Button className="mt-2" onClick={() => refetch()}>
          <RefreshCw className="mr-2 size-4" />
          Try again
        </Button>
      </div>
    );
  }

  const showFilterOverlay = isFilterPending && isFetching;
  const overlayLabel = isUpdating
    ? "Updating category..."
    : isCreating
      ? "Creating category..."
      : isDeleting
        ? "Deleting category..."
        : showFilterOverlay
          ? "Filtering categories..."
          : null;

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {overlayLabel && <LoadingOverlay label={overlayLabel} />}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="size-6 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Organize products and manage category status.
          </p>
        </div>

        <div className="flex gap-2">
          {canCreate && (
            <Button
              className="bg-blue-600 dark:text-white"
              onClick={handleAddCategory}
            >
              <PackagePlus className="mr-2 size-4" />
              Add category
            </Button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <CategoryStatsCards
        totalCategories={data?.pagination.total ?? 0}
        categories={categories}
      />

      {/* Category Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">All Categories</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Search applies across all pages.
            </p>
          </div>

          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            maxLength={100}
            placeholder="Search category name..."
            aria-label="Search categories"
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
                      colSpan={CategoryColumns.length}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {search
                        ? "No categories match your search."
                        : "No categories yet. Create your first category."}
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
                onClick={() => {
                  setPage((current) => current - 1);
                  setIsFilterPending(true);
                }}
                disabled={page <= 1 || isFetching}
              >
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setPage((current) => current + 1);
                  setIsFilterPending(true);
                }}
                disabled={page >= totalPages || isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Create / Update Category Dialog */}
      {formOpen && (
        <CategoryFormDialog
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);

            if (!open) {
              setEditingCategory(null);
            }
          }}
          category={editingCategory}
        />
      )}

      {/* Delete Category Dialog */}
      {deleteTarget && (
        <DeleteCategoryDialog
          category={deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        />
      )}
    </main>
  );
}
