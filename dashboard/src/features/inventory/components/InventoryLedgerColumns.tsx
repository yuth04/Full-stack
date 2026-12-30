import type { ColumnDef } from "@tanstack/react-table";
import type { InventoryLedgerEntry } from "../types/inventory";

function getProductName(entry: InventoryLedgerEntry): string {
  return entry.product?.productName || `Product #${entry.productId}`;
}

function getWarehouseName(entry: InventoryLedgerEntry): string {
  return entry.warehouse?.name || `Warehouse #${entry.warehouseId}`;
}

const referenceColumn: ColumnDef<InventoryLedgerEntry, unknown> = {
  accessorKey: "transactionReference",
  header: "Reference",
  cell: ({ getValue }) => (
    <span className="font-medium">{String(getValue())}</span>
  ),
};

const movementColumn: ColumnDef<InventoryLedgerEntry, unknown> = {
  accessorKey: "movementType",
  header: "Movement",
};

const productColumn: ColumnDef<InventoryLedgerEntry, unknown> = {
  id: "product",
  accessorFn: (row) => getProductName(row),
  header: "Product",
  cell: ({ row }) => (
    <span className="font-medium">{getProductName(row.original)}</span>
  ),
};

const warehouseColumn: ColumnDef<InventoryLedgerEntry, unknown> = {
  id: "warehouse",
  accessorFn: (row) => getWarehouseName(row),
  header: "Warehouse",
  cell: ({ row }) => (
    <span className="font-medium">{getWarehouseName(row.original)}</span>
  ),
};

const quantityColumns: ColumnDef<InventoryLedgerEntry, unknown>[] = [
  {
    accessorKey: "quantityIn",
    header: () => <div className="text-right">In</div>,
    cell: ({ getValue }) => (
      <div className="text-right">{getValue<number>()}</div>
    ),
  },
  {
    accessorKey: "quantityOut",
    header: () => <div className="text-right">Out</div>,
    cell: ({ getValue }) => (
      <div className="text-right">{getValue<number>()}</div>
    ),
  },
  {
    accessorKey: "balanceAfter",
    header: () => <div className="text-right">Balance</div>,
    cell: ({ getValue }) => (
      <div className="text-right">{getValue<number>()}</div>
    ),
  },
];

export const inventoryLedgerColumns: ColumnDef<
  InventoryLedgerEntry,
  unknown
>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ getValue }) => {
      const value = getValue<string>();
      return value ? new Date(value).toLocaleString() : "—";
    },
  },
  referenceColumn,
  movementColumn,
  productColumn,
  ...quantityColumns,
];

export const inventoryRecentMovementColumns: ColumnDef<
  InventoryLedgerEntry,
  unknown
>[] = [
  referenceColumn,
  movementColumn,
  productColumn,
  warehouseColumn,
  ...quantityColumns,
];
