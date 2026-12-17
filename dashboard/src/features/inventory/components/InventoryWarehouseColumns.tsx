import { Pencil } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import type { Warehouse } from "../types/inventory";

export const inventoryWarehouseColumns: ColumnDef<Warehouse, unknown>[] = [
  { accessorKey: "code", header: "Code", cell: ({ getValue }) => <span className="font-medium">{String(getValue())}</span> },
  { accessorKey: "name", header: "Name" },
  { accessorFn: (row) => row.address || "—", id: "address", header: "Address" },
  {
    accessorFn: (row) => `${row.isActive ? "Active" : "Inactive"}${row.isDefault ? " · Default" : ""}`,
    id: "status",
    header: "Status",
  },
  { accessorFn: (row) => row.locations?.length ?? 0, id: "locations", header: "Locations" },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row, table }) => table.options.meta?.canEditWarehouse ? (
      <div className="text-right">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => table.options.meta?.onEditWarehouse?.(row.original)}
        >
          <Pencil className="mr-2 size-4" />
          Edit
        </Button>
      </div>
    ) : null,
  },
];
