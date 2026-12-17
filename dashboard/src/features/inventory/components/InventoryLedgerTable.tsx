import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InventoryTable } from "./InventoryTable";
import { inventoryLedgerColumns } from "./InventoryLedgerColumns";
import type { InventoryLedgerEntry } from "../types/inventory";

interface InventoryLedgerTableProps {
  entries: InventoryLedgerEntry[];
  error?: Error | null;
}

export function InventoryLedgerTable({ entries, error }: InventoryLedgerTableProps) {
  return (
    <Card>
      <CardHeader><CardTitle>Inventory ledger</CardTitle></CardHeader>
      <CardContent className="p-0">
        {error ? (
          <div className="p-6 text-sm text-destructive">{error.message}</div>
        ) : (
          <InventoryTable
            columns={inventoryLedgerColumns}
            data={entries}
            emptyMessage="No posted movements yet."
          />
        )}
      </CardContent>
    </Card>
  );
}
