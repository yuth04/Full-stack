import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InventoryTable } from "./InventoryTable";
import { inventoryWarehouseColumns } from "./InventoryWarehouseColumns";
import type { Warehouse } from "../types/inventory";

interface InventoryWarehouseTableProps {
  warehouses: Warehouse[];
  error?: Error | null;
  canEdit: boolean;
  onEdit: (warehouse: Warehouse) => void;
}

export function InventoryWarehouseTable({ warehouses, error, canEdit, onEdit }: InventoryWarehouseTableProps) {
  return (
    <Card>
      <CardHeader><CardTitle>Warehouses</CardTitle></CardHeader>
      <CardContent className="p-0">
        {error ? (
          <div className="p-6 text-sm text-destructive">{error.message}</div>
        ) : (
          <InventoryTable
            columns={inventoryWarehouseColumns}
            data={warehouses}
            emptyMessage="No warehouses configured. Create one before receiving or adjusting stock."
            canEditWarehouse={canEdit}
            onEditWarehouse={onEdit}
          />
        )}
      </CardContent>
    </Card>
  );
}
