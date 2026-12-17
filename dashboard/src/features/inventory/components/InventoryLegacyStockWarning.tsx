import { Card, CardContent } from "@/components/ui/card";
import type { InventoryOverview } from "../types/inventory";

interface InventoryLegacyStockWarningProps {
  stock: InventoryOverview["legacyStockPending"];
}

export function InventoryLegacyStockWarning({ stock }: InventoryLegacyStockWarningProps) {
  if (stock.products <= 0) return null;

  return (
    <Card className="border-amber-500/50 bg-amber-500/5">
      <CardContent className="p-4 text-sm">
        <p className="font-medium">Legacy stock values differ from inventory balances</p>
        <p className="mt-1 text-muted-foreground">
          {stock.products} products have a difference between the legacy product quantity and inventory balances
          ({stock.quantity} units in absolute differences). Inventory balances are authoritative. These legacy values are shown for review only and will not be automatically applied to stock.
        </p>
      </CardContent>
    </Card>
  );
}
