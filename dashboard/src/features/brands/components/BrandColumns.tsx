"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildImageUrl } from "@/lib/image";
import type { Brand } from "../types/brand";

function BrandLogo({ brand }: { brand: Brand }) {
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const imageUrl = buildImageUrl(brand.logo);

  if (!imageUrl) {
    return (
      <div className="flex size-11 items-center justify-center rounded-md border bg-muted text-xs text-muted-foreground">
        No logo
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        aria-label={`Zoom ${brand.name} logo`}
        className="group relative block size-11 cursor-zoom-in overflow-hidden rounded-md border bg-white p-1 transition  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={imageUrl}
          alt={`${brand.name} logo`}
          className="size-full object-contain"
        />
      </button>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader></DialogHeader>
          <div className="flex items-center justify-center rounded-lg border bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={`${brand.name} logo`}
              className="max-h-[65vh] w-auto object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

const formatCreatedDate = (createdAt?: string) => {
  if (!createdAt) return "—";
  const date = createdAt.slice(0, 10);
  return date || "—";
};

export const BrandColumns: ColumnDef<Brand>[] = [
  {
    accessorKey: "logo",
    header: "Logo",
    cell: ({ row }) => <BrandLogo brand={row.original} />,
  },
  {
    accessorKey: "name",
    header: "Brand",
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        <p className="font-medium">{row.original.name}</p>
        <p className="text-xs text-muted-foreground">
          {row.original.slug || "No slug"}
        </p>
      </div>
    ),
  },
  {
    accessorFn: (row) => row.products?.length ?? 0,
    id: "productCount",
    header: "Products",
    cell: ({ row }) => row.original.products?.length ?? 0,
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
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatCreatedDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row, table }) => {
      const brand = row.original;
      const canUpdate = table.options.meta?.canUpdateBrand ?? false;
      const canDelete = table.options.meta?.canDeleteBrand ?? false;
      if (!canUpdate && !canDelete) return null;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Open brand actions</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {canUpdate && (
                <DropdownMenuItem
                  onClick={() => table.options.meta?.onUpdateBrand?.(brand)}
                >
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {canUpdate && canDelete && <DropdownMenuSeparator />}
              {canDelete && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => table.options.meta?.onDeleteBrand?.(brand)}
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
