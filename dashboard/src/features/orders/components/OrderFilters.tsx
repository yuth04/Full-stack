"use client";

import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrderFilters as OrderFilterValues } from "../types/order";

interface OrderFiltersProps {
  filters: OrderFilterValues;
  onChange: (patch: Partial<OrderFilterValues>) => void;
  advancedOpen?: boolean;
  onToggleAdvanced?: () => void;
}

export function OrderFilters({
  filters,
  onChange,
  advancedOpen = false,
  onToggleAdvanced,
}: OrderFiltersProps) {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search order number or customer…"
            className="pl-9"
            aria-label="Search order number or customer"
          />
        </div>

        <Select
          value={filters.orderType || "all"}
          onValueChange={(value) =>
            onChange({ orderType: value === "all" ? "" : value ?? "" })
          }
        >
          <SelectTrigger
            className="w-[130px]"
            aria-label="Filter by order type"
          >
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="pos">POS</SelectItem>
            <SelectItem value="online">Online</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.status || "all"}
          onValueChange={(value) =>
            onChange({ status: value === "all" ? "" : value ?? "" })
          }
        >
          <SelectTrigger
            className="w-[150px]"
            aria-label="Filter by order status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.paymentStatus || "all"}
          onValueChange={(value) =>
            onChange({ paymentStatus: value === "all" ? "" : value ?? "" })
          }
        >
          <SelectTrigger
            className="w-[160px]"
            aria-label="Filter by payment status"
          >
            <SelectValue placeholder="All payments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All payments</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
            <SelectItem value="partially_paid">Partially paid</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
            <SelectItem value="partially_refunded">Partially refunded</SelectItem>
          </SelectContent>
        </Select>

        {onToggleAdvanced && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={onToggleAdvanced}
            aria-expanded={advancedOpen}
          >
            <SlidersHorizontal className="size-3.5" />
            Dates
            <ChevronDown
              className={`size-3.5 transition-transform ${
                advancedOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        )}
      </div>

      {advancedOpen && (
        <div className="grid gap-3 border-t pt-3 sm:grid-cols-2 lg:max-w-md">
          <div className="space-y-1">
            <Label htmlFor="orders-from" className="text-xs">
              From
            </Label>
            <Input
              id="orders-from"
              type="date"
              value={filters.from}
              onChange={(event) => onChange({ from: event.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="orders-to" className="text-xs">
              To
            </Label>
            <Input
              id="orders-to"
              type="date"
              value={filters.to}
              onChange={(event) => onChange({ to: event.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}