import { Package, PackageCheck, PackageX, Boxes } from "lucide-react";
import type { Product } from "../types/product";
import { StatCard } from "./StatCard";

export function ProductStats({ products }: { products: Product[] }) {
  const stats = {
    total: products.length,
    active: products.filter((p) => p.isActive).length,
    outOfStock: products.filter((p) => (p.availableStock ?? 0) <= 0).length,
    inventory: products.reduce((total, p) => total + (p.availableStock ?? 0), 0),
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Products"
        value={stats.total}
        description="Products on this page"
        icon={Package}
      />
      <StatCard
        title="Active Products"
        value={stats.active}
        description="Currently active on this page"
        icon={PackageCheck}
      />
      <StatCard
        title="Out of Stock"
        value={stats.outOfStock}
        description="Products with zero quantity"
        icon={PackageX}
      />
      <StatCard
        title="Available Stock"
        value={stats.inventory.toLocaleString()}
        description="Available units on this page"
        icon={Boxes}
      />
    </div>
  );
}
