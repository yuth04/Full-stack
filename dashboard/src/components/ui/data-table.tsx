"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useCategories } from "@/features/categories/hooks/useCategory";
import { useBrands } from "@/features/brands/hooks/useBrand";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import type { Brand, Category } from "@/features/products/types/product";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    onDeleteProduct?: (product: TData) => void;
    onUpdateProduct?: (product: TData) => void;
    canDeleteProduct?: boolean;
    canUpdateProduct?: boolean;
  }
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
  onAddProduct: () => void;
  onDeleteProduct: (product: TData) => void;
  onUpdateProduct: (product: TData) => void;
  canDeleteProduct?: boolean;
  canUpdateProduct?: boolean;
  onDeleteProductVariant?: (variant: TData) => void;
  categoryId?: number;
  brandId?: number;
  onCategoryChange: (id: number | undefined) => void;
  onBrandChange: (id: number | undefined) => void;
}

const ALL_CATEGORIES = "All Categories";
const ALL_BRANDS = "All Brands";

function extractList<T extends { id: number; name: string }>(
  raw: unknown,
): T[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as { data?: unknown; items?: unknown };
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.items)) return obj.items;
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as { data?: unknown; items?: unknown };
      if (Array.isArray(nested.data)) return nested.data;
      if (Array.isArray(nested.items)) return nested.items;
    }
  }
  return [];
}

export function DataTable<
  TData extends {
    category?: { id?: number; name?: string } | null;
    brand?: { id?: number; name?: string } | null;
  },
>({
  columns,
  data,
  page,
  totalPages,
  onPageChange,
  onDeleteProduct,
  onUpdateProduct,
  canDeleteProduct = false,
  canUpdateProduct = false,
  onDeleteProductVariant,
  categoryId,
  brandId,
  onCategoryChange,
  onBrandChange,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const { can } = usePermissions();

  const { data: categoriesData } = useCategories(can("category.read"));
  const { data: brandsData } = useBrands(can("brand.read"));

  // All categories from DB (even if 0 products belong to them)
  const categories = React.useMemo(() => {
    const categoriesById = new Map<number, Category>();
    for (const category of extractList<Category>(categoriesData)) {
      categoriesById.set(category.id, category);
    }
    for (const row of data) {
      if (row.category?.id && row.category.name) {
        categoriesById.set(row.category.id, {
          id: row.category.id,
          name: row.category.name,
        });
      }
    }
    return [...categoriesById.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [categoriesData, data]);

  // All brands from DB (even if 0 products belong to them)
  const brands = React.useMemo(() => {
    const brandsById = new Map<number, Brand>();
    for (const brand of extractList<Brand>(brandsData)) {
      brandsById.set(brand.id, brand);
    }
    for (const row of data) {
      if (row.brand?.id && row.brand.name) {
        brandsById.set(row.brand.id, {
          id: row.brand.id,
          name: row.brand.name,
        });
      }
    }
    return [...brandsById.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [brandsData, data]);

  const selectedCategory = String(categoryId ?? ALL_CATEGORIES);
  const selectedBrand = String(brandId ?? ALL_BRANDS);

  const selectedCategoryLabel =
    categoryId == null
      ? ALL_CATEGORIES
      : (categories.find((c) => c.id === categoryId)?.name ??
        String(categoryId));

  const selectedBrandLabel =
    brandId == null
      ? ALL_BRANDS
      : (brands.find((b) => b.id === brandId)?.name ?? String(brandId));

  const table = useReactTable({
    data,
    columns,
    meta: {
      onDeleteProduct,
      onUpdateProduct,
      canDeleteProduct,
      canUpdateProduct,
      onDeleteProductVariant,
    },
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,

    globalFilterFn: (row, _columnId, filterValue) => {
      const search = String(filterValue).trim().toLowerCase();

      if (!search) return true;

      return Object.values(row.original as Record<string, unknown>).some(
        (value) => {
          if (typeof value === "string") {
            return value.toLowerCase().includes(search);
          }

          if (value && typeof value === "object") {
            return Object.values(value as Record<string, unknown>).some(
              (nestedValue) =>
                typeof nestedValue === "string" &&
                nestedValue.toLowerCase().includes(search),
            );
          }

          return false;
        },
      );
    },

    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          placeholder="Search products..."
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          {can("category.read") && (
            <Select
              value={selectedCategory}
              onValueChange={(value) => {
                if (value === ALL_CATEGORIES || value == null) {
                  onCategoryChange(undefined);
                  return;
                }
                const id = Number(value);
                if (Number.isSafeInteger(id) && id > 0) onCategoryChange(id);
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filter category">
                  {selectedCategoryLabel}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORIES}>All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Brand Filter */}
          {can("brand.read") && (
            <Select
              value={selectedBrand}
              onValueChange={(value) => {
                if (value === ALL_BRANDS || value == null) {
                  onBrandChange(undefined);
                  return;
                }
                const id = Number(value);
                if (Number.isSafeInteger(id) && id > 0) onBrandChange(id);
              }}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter brand">
                  {selectedBrandLabel}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_BRANDS}>All Brands</SelectItem>
                {brands.map((brand) => (
                  <SelectItem key={brand.id} value={String(brand.id)}>
                    {brand.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Add Product */}
          {/* <Button onClick={onAddProduct}>
            <Plus className="mr-2 size-4" />
            Add Product
          </Button> */}
        </div>
      </div>

      {/* Product Table */}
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
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {Math.max(totalPages, 1)}
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
