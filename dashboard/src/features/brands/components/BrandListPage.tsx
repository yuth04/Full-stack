"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { BadgeCheck, Package, PackagePlus, RefreshCw } from "lucide-react";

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
import { BrandColumns } from "./BrandColumns";
import { BrandFormDialog } from "./BrandFormDialog";
import { DeleteBrandDialog } from "./DeleteBrandDialog";
import { useBrandList } from "../hooks/useBrand";
import type { Brand } from "../types/brand";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";
import { BrandStatsCards } from "./BrandStatsCards";

const PAGE_SIZE = 10;

function BrandTableLoadingState() {
  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={3} />
      <TableSkeleton />
    </div>
  );
}

export function BrandListPage() {
  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingBrand, setEditingBrand] = React.useState<Brand | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Brand | null>(null);
  const { can } = usePermissions();
  const canCreate = can("brand.create");
  const canUpdate = can("brand.update");
  const canDelete = can("brand.delete");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, isFetching, refetch } = useBrandList(
    page,
    PAGE_SIZE,
    search,
  );
  const brands = data?.data ?? [];
  const totalPages = Math.max(data?.pagination.last_page ?? 1, 1);

  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // TanStack Table is intentionally used despite the React Compiler warning.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: brands,
    columns: BrandColumns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      onUpdateBrand: (brand: Brand) => {
        setEditingBrand(brand);
        setFormOpen(true);
      },
      onDeleteBrand: (brand: Brand) => setDeleteTarget(brand),
      canUpdateBrand: canUpdate,
      canDeleteBrand: canDelete,
    },
  });

  const handleAddBrand = () => {
    setEditingBrand(null);
    setFormOpen(true);
  };

  if (isLoading) return <BrandTableLoadingState />;

  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <BadgeCheck className="size-7 text-destructive" />
        </div>
        <h1 className="text-lg font-semibold">Unable to load brands</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {error.message || "Something went wrong while loading your brands."}
        </p>
        <Button className="mt-2" onClick={() => refetch()}>
          <RefreshCw className="mr-2 size-4" />
          Try again
        </Button>
      </div>
    );
  }

  const activeCount = brands.filter((brand) => brand.isActive).length;
  const productCount = brands.reduce(
    (total, brand) => total + (brand.products?.length ?? 0),
    0,
  );

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BadgeCheck className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage brand names, logos, and product associations.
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
            <Button  className={"bg-blue-600 dark:text-white"} onClick={handleAddBrand}>
              <PackagePlus className="mr-2 size-4" />
              Add brand
            </Button>
          )}
        </div>
      </div>
      {/* BrandStatsCards */}
      <BrandStatsCards
        totalBrands={data?.pagination.total ?? 0}
        brands={brands}
      />
      {/* <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total brands</CardTitle>
            <BadgeCheck className="size-4 text-muted-foreground" />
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
            <BadgeCheck className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <CardDescription>
              Active brands in the current results
            </CardDescription>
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
              Products associated with these brands
            </CardDescription>
          </CardContent>
        </Card>
      </div> */}

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">All Brands</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Search applies across all pages.
            </p>
          </div>
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            maxLength={100}
            placeholder="Search brand name..."
            aria-label="Search brands"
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
                      colSpan={BrandColumns.length}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {search
                        ? "No brands match your search."
                        : "No brands yet. Create your first brand."}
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
        <BrandFormDialog
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditingBrand(null);
          }}
          brand={editingBrand}
        />
      )}
      {deleteTarget && (
        <DeleteBrandDialog
          brand={deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        />
      )}
    </main>
  );
}
