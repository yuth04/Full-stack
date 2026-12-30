"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Boxes, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/utils";
import type { ProductVariant } from "../types/types";

export const ProductVariantColumns: ColumnDef<ProductVariant>[] = [
  {
    accessorKey: "variantName",
    header: "Variant",
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        <p className="font-medium">{row.original.variantName}</p>
        <p className="text-xs text-muted-foreground">
          Variant #{row.original.id}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => row.original.sku || "—",
  },
  {
    accessorFn: (row) =>
      row.product?.productName ?? `Product #${row.productId}`,
    id: "product",
    header: "Product",
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        <p>
          {row.original.product?.productName ?? `Product #${row.original.productId}`}
        </p>
        <p className="text-xs text-muted-foreground">
          Product #{row.original.productId}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "costPrice",
    header: "Cost",
    cell: ({ row }) => {
      const cost = row.original.costPrice;
      if (cost === undefined || cost === null || cost === "") {
        return <span className="text-muted-foreground">—</span>;
      }
      return formatCurrency(cost);
    },
  },
  {
    accessorKey: "sellingPrice",
    header: "Selling price",
    cell: ({ row }) => (
      <span className="font-medium">
        {formatCurrency(row.original.sellingPrice)}
      </span>
    ),
  },
  {
    accessorKey: "availableStock",
    header: "Stock",
    cell: ({ row }) => {
      const rawStock = row.original.availableStock;
      if (rawStock === undefined || rawStock === null) {
        return <span className="text-muted-foreground">—</span>;
      }

      const stock = Number(rawStock);
      if (Number.isNaN(stock)) {
        return <span className="text-muted-foreground">—</span>;
      }

      return (
        <span
          className={
            stock <= 0
              ? "font-medium text-destructive"
              : stock <= 10
                ? "font-medium text-orange-500"
                : "font-medium"
          }
        >
          {stock.toLocaleString()}
        </span>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "default" : "secondary"}>
        {row.original.isActive ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row, table }) => {
      const variant = row.original;
      const onViewInventory = table.options.meta?.onViewInventory;
      const canUpdate = table.options.meta?.canUpdateProductVariant ?? false;
      const canDelete = table.options.meta?.canDeleteProductVariant ?? false;
      if (!onViewInventory && !canUpdate && !canDelete) return null;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Open variant actions</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {onViewInventory && (
                <DropdownMenuItem onClick={() => onViewInventory(variant)}>
                  <Boxes className="mr-2 size-4" />
                  View in Inventory
                </DropdownMenuItem>
              )}
              {onViewInventory && (canUpdate || canDelete) && (
                <DropdownMenuSeparator />
              )}
              {canUpdate && (
                <DropdownMenuItem
                  onClick={() =>
                    table.options.meta?.onUpdateProductVariant?.(variant)
                  }
                >
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {canUpdate && canDelete && <DropdownMenuSeparator />}
              {canDelete && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() =>
                    table.options.meta?.onDeleteProductVariant?.(variant)
                  }
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];
