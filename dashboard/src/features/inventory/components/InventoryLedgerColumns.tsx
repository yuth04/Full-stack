import type { ColumnDef } from "@tanstack/react-table";
import type { InventoryLedgerEntry } from "../types/inventory";

export const inventoryLedgerColumns: ColumnDef<InventoryLedgerEntry, unknown>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ getValue }) => {
      const value = getValue<string>();
      return value ? new Date(value).toLocaleString() : "—";
    },
  },
  { accessorKey: "transactionReference", header: "Reference", cell: ({ getValue }) => <span className="font-medium">{String(getValue())}</span> },
  { accessorKey: "movementType", header: "Movement" },
  { accessorKey: "productId", header: "Product" },
  { accessorKey: "quantityIn", header: () => <div className="text-right">In</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "quantityOut", header: () => <div className="text-right">Out</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "balanceAfter", header: () => <div className="text-right">Balance</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
];

export const inventoryRecentMovementColumns: ColumnDef<InventoryLedgerEntry, unknown>[] = [
  { accessorKey: "transactionReference", header: "Reference", cell: ({ getValue }) => <span className="font-medium">{String(getValue())}</span> },
  { accessorKey: "movementType", header: "Movement" },
  { accessorKey: "productId", header: "Product" },
  { accessorKey: "warehouseId", header: "Warehouse" },
  { accessorKey: "quantityIn", header: () => <div className="text-right">In</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "quantityOut", header: () => <div className="text-right">Out</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "balanceAfter", header: () => <div className="text-right">Balance</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
];
