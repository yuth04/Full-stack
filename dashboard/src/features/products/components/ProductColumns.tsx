"use client";

import Image from "next/image";
import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { buildImageUrl } from "@/lib/image";
import { formatCurrency } from "@/lib/utils";
import { Product } from "@/features/products/types/product";

function ProductImage({ src, name }: { src: string | null; name: string }) {
  const [open, setOpen] = useState(false);
  const imageUrl = buildImageUrl(src);

  if (!imageUrl) {
    return (
      <div className="flex size-12 items-center justify-center rounded-md border bg-muted text-xs text-muted-foreground">
        No image
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Zoom ${name} image`}
        className="relative size-12 cursor-zoom-in overflow-hidden rounded-md border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="48px"
          className="object-cover"
        />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <div className="flex items-center justify-center rounded-lg border bg-white p-6">
            <div className="relative aspect-square max-h-[65vh] w-full">
              <Image
                src={imageUrl}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 512px"
                className="object-contain"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export const ProductColumns: ColumnDef<Product>[] = [
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => (
      <ProductImage src={row.original.image} name={row.original.productName} />
    ),
  },
  {
    accessorKey: "productName",
    header: "Product",
    cell: ({ row }) => (
      <div className="min-w-[160px]">
        <p className="font-medium">{row.original.productName}</p>
        <p className="text-xs text-muted-foreground">
          {row.original.slug ? `Slug: ${row.original.slug}` : "No slug"}
        </p>
      </div>
    ),
  },
  {
    accessorFn: (row) => row.variants?.length ?? 0,
    id: "variants",
    header: "Variants",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.variants?.length ?? 0}
      </span>
    ),
  },
  {
    accessorFn: (row) => row.category?.name ?? "Uncategorized",
    id: "category",
    header: "Category",
  },
  {
    accessorFn: (row) => row.brand?.name ?? "Unbranded",
    id: "brand",
    header: "Brand",
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => (
      <span className="font-medium">{formatCurrency(row.original.price)}</span>
    ),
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
      const product = row.original;
      const canUpdate = table.options.meta?.canUpdateProduct ?? false;
      const canDelete = table.options.meta?.canDeleteProduct ?? false;
      if (!canUpdate && !canDelete) return null;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Open actions</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {canUpdate && (
                <DropdownMenuItem
                  onClick={() => table.options.meta?.onUpdateProduct?.(product)}
                >
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {canUpdate && canDelete && <DropdownMenuSeparator />}
              {canDelete && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => table.options.meta?.onDeleteProduct?.(product)}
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
