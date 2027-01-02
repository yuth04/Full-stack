import type { ReactNode } from "react";
import {
  AlertTriangle,
  Boxes,
  PackageCheck,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InventoryTable } from "./InventoryTable";
import { inventoryRecentMovementColumns } from "./InventoryLedgerColumns";
import type { InventoryOverview as InventoryOverviewData } from "../types/inventory";

interface InventoryOverviewProps {
  data?: InventoryOverviewData;
  isLoading: boolean;
  error?: Error | null;
}

export function InventoryOverview({
  data,
  isLoading,
  error,
}: InventoryOverviewProps) {
  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="p-6 text-sm text-destructive">
            {error.message}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="On hand"
            value={data?.quantityOnHand ?? 0}
            icon={<Boxes className="size-4 text-muted-foreground" />}
          />
          <SummaryCard
            title="Reserved"
            value={data?.quantityReserved ?? 0}
            icon={<PackageCheck className="size-4 text-muted-foreground" />}
          />
          <SummaryCard
            title="Damaged"
            value={data?.quantityDamaged ?? 0}
            icon={<AlertTriangle className="size-4 text-muted-foreground" />}
          />
          <SummaryCard
            title="Low stock positions"
            value={data?.lowStockPositions ?? 0}
            icon={<WarehouseIcon className="size-4 text-muted-foreground" />}
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent inventory movements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <InventoryTable
            columns={inventoryRecentMovementColumns}
            data={data?.recentLedger ?? []}
            emptyMessage="No inventory movements yet."
          />
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
