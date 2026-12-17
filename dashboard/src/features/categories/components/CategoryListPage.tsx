"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Package, PackagePlus, Plus, RefreshCw, Tags } from "lucide-react";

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
import { CategoryColumns } from "./CategoryColumns";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";
import { useCategoryList } from "../hooks/useCategory";
import type { Category } from "../types/category.type";
import { usePermissions } from "@/features/auth/hooks/usePermissions";

const PAGE_SIZE = 10;

function CategoryTableLoadingState() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl border bg-muted/40"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-xl border bg-muted/40" />
    </div>
  );
}

export function CategoryListPage() {
  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);
  const { can } = usePermissions();
  const canCreate = can("category.create");
  const canUpdate = can("category.update");
  const canDelete = can("category.delete");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, isFetching, refetch } =
    useCategoryList(page, PAGE_SIZE, search);
  const categories = data?.data ?? [];
  const totalPages = Math.max(data?.pagination.last_page ?? 1, 1);

  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // TanStack Table is intentionally used despite the React Compiler warning.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: categories,
    columns: CategoryColumns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      onUpdateCategory: (category: Category) => {
        setEditingCategory(category);
        setFormOpen(true);
      },
      onDeleteCategory: (category: Category) => setDeleteTarget(category),
      canUpdateCategory: canUpdate,
      canDeleteCategory: canDelete,
    },
  });

  const handleAddCategory = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  if (isLoading) return <CategoryTableLoadingState />;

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

  const activeCount = categories.filter((category) => category.isActive).length;
  const productCount = categories.reduce(
    (total, category) => total + (category.products?.length ?? 0),
    0,
  );

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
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
          {/* <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button> */}
          {canCreate && (
            <Button onClick={handleAddCategory}>
              <PackagePlus className="mr-2 size-4" />
              Add category
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total categories</CardTitle>
            <Tags className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.pagination.total ?? 0}
            </div>
            <CardDescription>Matching your current search</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Active on this page</CardTitle>
            <Tags className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <CardDescription>Active in the current results</CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Products on this page</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productCount}</div>
            <CardDescription>
              Products associated with these categories
            </CardDescription>
          </CardContent>
        </Card>
      </div>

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

      {formOpen && (
        <CategoryFormDialog
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditingCategory(null);
          }}
          category={editingCategory}
        />
      )}
      {deleteTarget && (
        <DeleteCategoryDialog
          category={deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        />
      )}
    </main>
  );
}
