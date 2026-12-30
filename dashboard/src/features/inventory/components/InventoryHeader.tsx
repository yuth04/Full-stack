"use client";

import { Boxes, PackagePlus, Plus, RefreshCw, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Warehouse } from "../types/inventory";

export type InventoryDialogName = "receive" | "adjust" | "warehouse" | "edit-warehouse";

interface InventoryHeaderProps {
  warehouses: Warehouse[];
  warehouseId?: number;
  canReceive: boolean;
  canAdjust: boolean;
  onWarehouseChange: (warehouseId: number | undefined) => void;
  onRefresh: () => void;
  onOpenDialog: (dialog: InventoryDialogName) => void;
}


export function InventoryHeader({
  warehouses,
  warehouseId,
  canReceive,
  canAdjust,
  onWarehouseChange,
  onRefresh,
  onOpenDialog,
}: InventoryHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Boxes className="size-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Warehouse stock, balances, and movement history.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Filter by warehouse"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          value={warehouseId ?? ""}
          onChange={(event) => onWarehouseChange(event.target.value ? Number(event.target.value) : undefined)}
        >
          <option value="">All warehouses</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
          ))}
        </select>
        <Button variant="outline" onClick={onRefresh}>
          <RefreshCw className="mr-2 size-4" />
          Refresh
        </Button>
        {canReceive && (
          <Button onClick={() => onOpenDialog("receive")} disabled={!warehouses.length}>
            <PackagePlus className="mr-2 size-4" />
            Receive stock
          </Button>
        )}
        {canAdjust && (
          <Button variant="outline" onClick={() => onOpenDialog("adjust")} disabled={!warehouses.length}>
            <SlidersHorizontal className="mr-2 size-4" />
            Adjust stock
          </Button>
        )}
        {canReceive && (
          <Button variant="outline" onClick={() => onOpenDialog("warehouse")}>
            <Plus className="mr-2 size-4" />
            Add warehouse
          </Button>
        )}
      </div>
    </div>
  );
}
