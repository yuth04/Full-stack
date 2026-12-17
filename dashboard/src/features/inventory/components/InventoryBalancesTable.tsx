"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InventoryTable } from "./InventoryTable";
import { inventoryBalanceColumns } from "./InventoryBalanceColumns";
import type { InventoryBalance } from "../types/inventory";

interface InventoryBalancesTableProps {
  balances: InventoryBalance[];
  error?: Error | null;
  search: string;
  onSearchChange: (search: string) => void;
}

export function InventoryBalancesTable({ balances, error, search, onSearchChange }: InventoryBalancesTableProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Stock levels</CardTitle>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search product"
          className="w-52"
        />
      </CardHeader>
      <CardContent className="p-0">
        {error ? (
          <div className="p-6 text-sm text-destructive">{error.message}</div>
        ) : (
          <InventoryTable
            columns={inventoryBalanceColumns}
            data={balances}
            emptyMessage="No inventory balances found."
          />
        )}
      </CardContent>
    </Card>
  );
}
