import type { ColumnDef } from "@tanstack/react-table";
import type { InventoryBalance } from "../types/inventory";

export const inventoryBalanceColumns: ColumnDef<InventoryBalance, unknown>[] = [
  {
    accessorFn: (row) => row.product?.productName ?? `Product ${row.productId}`,
    id: "product",
    header: "Product",
    cell: ({ getValue }) => <span className="font-medium">{String(getValue())}</span>,
  },
  {
    accessorFn: (row) => row.variant
      ? `${row.variant.variantName}${row.variant.sku ? ` · ${row.variant.sku}` : ""}`
      : "—",
    id: "variant",
    header: "Variant",
  },
  {
    accessorFn: (row) => row.warehouse?.name ?? `Warehouse ${row.warehouseId}`,
    id: "warehouse",
    header: "Warehouse",
  },
  {
    accessorFn: (row) => row.location?.name ?? "—",
    id: "location",
    header: "Location",
  },
  { accessorKey: "quantityOnHand", header: () => <div className="text-right">On hand</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "quantityReserved", header: () => <div className="text-right">Reserved</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "quantityDamaged", header: () => <div className="text-right">Damaged</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
  { accessorKey: "reorderLevel", header: () => <div className="text-right">Reorder</div>, cell: ({ getValue }) => <div className="text-right">{getValue<number>()}</div> },
];
