"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ImagePlus, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Category } from "../types/category.type";
import { buildImageUrl } from "@/lib/image";

const formatCreatedDate = (createdAt?: string) =>
  createdAt ? createdAt.slice(0, 10) || "—" : "—";

export const CategoryColumns: ColumnDef<Category>[] = [
  {
    accessorKey: "name",
    header: "Category",
    cell: ({ row }) => {
      const logoUrl = buildImageUrl(row.original.logo);
      return (
        <div className="flex min-w-[180px] items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={`${row.original.name} logo`} className="h-full w-full object-contain p-1" />
            ) : (
              <ImagePlus aria-hidden="true" className="size-4 text-muted-foreground" />
            )}
          </div>
          <p className="font-medium">{row.original.name}</p>
        </div>
      );
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <p className="max-w-[360px] truncate text-sm text-muted-foreground">
        {row.original.description || "—"}
      </p>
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
      const category = row.original;
      const canUpdate = table.options.meta?.canUpdateCategory ?? false;
      const canDelete = table.options.meta?.canDeleteCategory ?? false;
      if (!canUpdate && !canDelete) return null;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Open category actions</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              {canUpdate && (
                <DropdownMenuItem
                  onClick={() =>
                    table.options.meta?.onUpdateCategory?.(category)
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
                    table.options.meta?.onDeleteCategory?.(category)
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
