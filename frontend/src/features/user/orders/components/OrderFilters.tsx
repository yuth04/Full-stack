import Link from "next/link";
import { cn } from "@/lib/utils";
import { ORDER_FILTERS, type OrderFilter } from "../utils/order-status";

export function OrderFilters({ active }: { active: OrderFilter }) {
  return (
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {ORDER_FILTERS.map((filter) => {
        const isActive = filter === active;
        const href =
          filter === "All"
            ? "/user/orders"
            : `/user/orders?status=${filter.toLowerCase()}`;
        return (
          <Link
            key={filter}
            href={href}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "border-primary bg-primary/10 text-primary"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {filter}
          </Link>
        );
      })}
    </div>
  );
}