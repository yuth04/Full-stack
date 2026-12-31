import { Package, PackageCheck, PackageX } from "lucide-react";
import type { Product } from "../types/product";
import { StatCard } from "./StatCard";

export function ProductStats({ products }: { products: Product[] }) {
  const total = products.length;
  const active = products.filter((p) => p.isActive).length;
  const inactive = total - active;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        title="Products"
        value={total}
        description="Products on this page"
        icon={Package}
      />
      <StatCard
        title="Active Products"
        value={active}
        description="Currently active on this page"
        icon={PackageCheck}
      />
      <StatCard
        title="Inactive Products"
        value={inactive}
        description="Currently inactive on this page"
        icon={PackageX}
      />
    </div>
  );
}
