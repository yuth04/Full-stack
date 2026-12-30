"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ClipboardList,
  Filter,
  RefreshCw,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useOrders } from "../hooks/useOrders";
import type { OrderFilters as OrderFilterValues } from "../types/order";
import { OrderFilters } from "./OrderFilters";
import { OrderTable } from "./OrderTable";

const DEFAULT_FILTERS: OrderFilterValues = {
  page: 1,
  limit: 20,
  search: "",
  orderType: "",
  status: "",
  paymentStatus: "",
  from: "",
  to: "",
};

const toStartDate = (date: string) =>
  date ? new Date(`${date}T00:00:00`).toISOString() : "";
const toEndDate = (date: string) =>
  date ? new Date(`${date}T23:59:59.999`).toISOString() : "";

const FILTER_LABELS: Record<string, string> = {
  orderType: "Type",
  status: "Status",
  paymentStatus: "Payment",
};

const PRETTY: Record<string, string> = {
  pos: "POS",
  online: "Online",
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  partially_paid: "Partially paid",
  paid: "Paid",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
};

export function OrdersPage() {
  const { can } = usePermissions();
  const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(filters.search),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const requestFilters = React.useMemo(
    () => ({
      ...filters,
      search: debouncedSearch,
      from: toStartDate(filters.from),
      to: toEndDate(filters.to),
    }),
    [filters, debouncedSearch],
  );
  const query = useOrders(requestFilters);
  const response = query.data;
  const orders = response?.data ?? [];
  const pagination = response?.pagination;

  const updateFilters = (patch: Partial<OrderFilterValues>) =>
    setFilters((current) => ({ ...current, ...patch, page: 1 }));

  const activeChips = React.useMemo(() => {
    const chips: { key: keyof OrderFilterValues; label: string; value: string }[] = [];
    if (filters.orderType)
      chips.push({
        key: "orderType",
        label: FILTER_LABELS.orderType,
        value: PRETTY[filters.orderType] ?? filters.orderType,
      });
    if (filters.status)
      chips.push({
        key: "status",
        label: FILTER_LABELS.status,
        value: PRETTY[filters.status] ?? filters.status,
      });
    if (filters.paymentStatus)
      chips.push({
        key: "paymentStatus",
        label: FILTER_LABELS.paymentStatus,
        value: PRETTY[filters.paymentStatus] ?? filters.paymentStatus,
      });
    if (filters.from)
      chips.push({ key: "from", label: "From", value: filters.from });
    if (filters.to) chips.push({ key: "to", label: "To", value: filters.to });
    return chips;
  }, [filters]);

  const clearFilter = (key: keyof OrderFilterValues) =>
    updateFilters({ [key]: "" } as Partial<OrderFilterValues>);

  const clearAll = () => setFilters(DEFAULT_FILTERS);

  const hasActiveFilters = activeChips.length > 0 || Boolean(filters.search);

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ClipboardList className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Search and review POS and online orders.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw
              className={`mr-2 size-4 ${query.isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          {can("pos.use") && (
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/pos" />}
            >
              Open POS
            </Button>
          )}
        </div>
      </header>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b p-3">
          <OrderFilters
            filters={filters}
            onChange={updateFilters}
            onToggleAdvanced={() => setFiltersOpen((v) => !v)}
            advancedOpen={filtersOpen}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-3 py-2">
            <span className="text-xs font-medium text-muted-foreground">
              Active filters:
            </span>
            {filters.search && (
              <Badge variant="secondary" className="gap-1">
                Search: “{filters.search}”
                <button
                  type="button"
                  aria-label="Clear search"
                  className="rounded-full p-0.5 hover:bg-muted"
                  onClick={() => updateFilters({ search: "" })}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            )}
            {activeChips.map((chip) => (
              <Badge key={chip.key} variant="secondary" className="gap-1">
                {chip.label}: {chip.value}
                <button
                  type="button"
                  aria-label={`Clear ${chip.label} filter`}
                  className="rounded-full p-0.5 hover:bg-muted"
                  onClick={() => clearFilter(chip.key)}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={clearAll}
            >
              Clear all
            </Button>
          </div>
        )}
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">All orders</h2>
              {pagination && (
                <Badge variant="secondary" className="font-normal">
                  {pagination.total}
                </Badge>
              )}
            </div>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Filter className="size-3.5" />
              {hasActiveFilters ? "Filtered" : "No filters"}
            </span>
          </div>

          {query.isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </div>
          ) : query.isError ? (
            <Alert variant="destructive" className="m-4">
              <AlertCircle className="size-4" />
              <AlertTitle>Unable to load orders</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>{query.error.message}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => query.refetch()}
                >
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <ClipboardList className="size-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">No orders found</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting or clearing your filters."
                  : "Orders will appear here once they are created."}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={clearAll}
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <OrderTable orders={orders} />
              {pagination && pagination.last_page > 1 && (
                <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
                  <span className="text-muted-foreground">
                    Page {pagination.current_page} of {pagination.last_page}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.has_previous_page}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          page: Math.max(current.page - 1, 1),
                        }))
                      }
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.has_next_page}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          page: current.page + 1,
                        }))
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}