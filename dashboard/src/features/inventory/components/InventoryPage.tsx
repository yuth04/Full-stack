"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";

import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useProducts } from "@/features/products/hooks/useProducts";

import {
  useInventoryBalances,
  useInventoryLedger,
  useInventoryOverview,
  useWarehouses,
} from "../hooks/useInventory";

import type { Warehouse } from "../types/inventory";

import { InventoryActionDialogs } from "./InventoryActionDialogs";
import { InventoryBalancesTable } from "./InventoryBalancesTable";
import { InventoryHeader, type InventoryDialogName } from "./InventoryHeader";
import { InventoryLedgerTable } from "./InventoryLedgerTable";
import { InventoryLegacyStockWarning } from "./InventoryLegacyStockWarning";
import { InventoryOverview } from "./InventoryOverview";
import { InventoryWarehouseTable } from "./InventoryWarehouseTable";

const PAGE_SIZE = 20;

type InventoryTab = "overview" | "balances" | "ledger" | "warehouses";

const tabs: { value: InventoryTab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "balances", label: "Stock levels" },
  { value: "ledger", label: "Ledger" },
  { value: "warehouses", label: "Warehouses" },
];

/**
 * Inventory page loading state.
 * Reuses the three shared skeleton components.
 */
function InventoryLoadingState() {
  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={4} />
      <TableSkeleton />
    </main>
  );
}

export function InventoryPage() {
  const [tab, setTab] = React.useState<InventoryTab>("overview");
  const [search, setSearch] = React.useState("");
  const [warehouseId, setWarehouseId] = React.useState<number | undefined>();
  const [dialog, setDialog] = React.useState<InventoryDialogName | null>(null);

  const [editingWarehouse, setEditingWarehouse] =
    React.useState<Warehouse | null>(null);

  const { can } = usePermissions();

  const canView = can("inventory.read");
  const canReceive = can("inventory.create");
  const canAdjust = can("inventory.update");

  const overview = useInventoryOverview(warehouseId);
  const balances = useInventoryBalances(1, PAGE_SIZE, warehouseId, search);
  const ledger = useInventoryLedger(1, PAGE_SIZE, warehouseId);
  const warehouses = useWarehouses();
  const products = useProducts(1, 100, canReceive || canAdjust);

  const warehouseOptions = warehouses.data?.data ?? [];
  const productOptions = products.data?.data ?? [];

  // Permission check
  if (!canView) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="max-w-md text-center">
          <CardHeader>
            <CardTitle>Inventory access required</CardTitle>
          </CardHeader>

          <CardContent className="text-sm text-muted-foreground">
            Your role does not have permission to view inventory.
          </CardContent>
        </Card>
      </main>
    );
  }

  // Loading state
  if (
    overview.isLoading ||
    balances.isLoading ||
    ledger.isLoading ||
    warehouses.isLoading
  ) {
    return <InventoryLoadingState />;
  }

  const openDialog = (nextDialog: InventoryDialogName) => {
    setEditingWarehouse(null);
    setDialog(nextDialog);
  };

  const closeDialog = () => {
    setDialog(null);
    setEditingWarehouse(null);
  };

  const editWarehouse = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse);
    setDialog("edit-warehouse");
  };

  const refresh = () => {
    void overview.refetch();
    void balances.refetch();
    void ledger.refetch();
    void warehouses.refetch();
  };

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <InventoryHeader
        warehouses={warehouseOptions}
        warehouseId={warehouseId}
        canReceive={canReceive}
        canAdjust={canAdjust}
        onWarehouseChange={setWarehouseId}
        onRefresh={refresh}
        onOpenDialog={openDialog}
      />

      {canAdjust && (
        <p className="text-sm text-muted-foreground">
          Stock entries are preserved in the ledger. To correct a posted
          movement, use a compensating adjustment; inventory records cannot be
          deleted.
        </p>
      )}

      <InventoryLegacyStockWarning
        stock={
          overview.data?.data.legacyStockPending ?? {
            products: 0,
            quantity: 0,
          }
        }
      />

      {/* Inventory Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            variant={tab === value ? "default" : "outline"}
            onClick={() => setTab(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <InventoryOverview
          data={overview.data?.data}
          isLoading={overview.isLoading}
          error={overview.isError ? overview.error : null}
        />
      )}

      {/* Stock Balances Tab */}
      {tab === "balances" && (
        <InventoryBalancesTable
          balances={balances.data?.data ?? []}
          error={balances.isError ? balances.error : null}
          search={search}
          onSearchChange={setSearch}
        />
      )}

      {/* Inventory Ledger Tab */}
      {tab === "ledger" && (
        <InventoryLedgerTable
          entries={ledger.data?.data ?? []}
          error={ledger.isError ? ledger.error : null}
        />
      )}

      {/* Warehouses Tab */}
      {tab === "warehouses" && (
        <InventoryWarehouseTable
          warehouses={warehouseOptions}
          error={warehouses.isError ? warehouses.error : null}
          canEdit={canAdjust}
          onEdit={editWarehouse}
        />
      )}

      {/* Inventory Action Dialogs */}
      <InventoryActionDialogs
        dialog={dialog}
        warehouses={warehouseOptions}
        products={productOptions}
        productsError={products.isError ? products.error.message : undefined}
        productsLoading={products.isLoading}
        selectedWarehouseId={warehouseId}
        editingWarehouse={editingWarehouse}
        onClose={closeDialog}
      />
    </main>
  );
}
