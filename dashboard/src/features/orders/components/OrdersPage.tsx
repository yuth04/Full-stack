"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ClipboardList, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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

export function OrdersPage() {
  const { can } = usePermissions();
  const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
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

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Search and review POS and online orders.
          </p>
        </div>
        {can("pos.use") && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/pos" />}
          >
            Open POS
          </Button>
        )}
      </header>

      <OrderFilters filters={filters} onChange={updateFilters} />

      <Card>
        <CardContent className="space-y-4 p-0">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 className="font-semibold">All orders</h2>
              {pagination && (
                <p className="text-xs text-muted-foreground">
                  {pagination.total} total
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={`mr-2 size-4 ${query.isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
          {query.isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-12 animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : query.isError ? (
            <Alert variant="destructive" className="m-4">
              <AlertCircle className="size-4" />
              <AlertTitle>Unable to load orders</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>{query.error.message}</span>
                <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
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
