"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { CustomerStats } from "./CustomerStats";
import { CustomerTable } from "./CustomerTable";

import { useCustomers, useUpdateCustomerStatus } from "../hooks/useCustomer";

import type { Customer, CustomerStatus } from "../types/customer.types";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";

const PAGE_SIZE = 10;

function CustomersLoadingState() {
  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <PageHeaderSkeleton />
      <StatsGridSkeleton count={3} />
      <TableSkeleton />
    </main>
  );
}

export function CustomersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | CustomerStatus>(
    "All",
  );

  const [page, setPage] = useState(1);

  const deferredSearch = useDeferredValue(search);

  const {
    data: listData,
    isFetching,
    isLoading,
  } = useCustomers({
    page,
    limit: PAGE_SIZE,
    search: deferredSearch.trim() || undefined,
  });

  const updateStatus = useUpdateCustomerStatus();

  const rawCustomers: Customer[] = listData?.data ?? [];

  const customers = useMemo(() => {
    if (statusFilter === "All") return rawCustomers;

    const wantActive = statusFilter === "Active";

    return rawCustomers.filter((customer) => customer.isActive === wantActive);
  }, [rawCustomers, statusFilter]);

  const activeCount = rawCustomers.filter(
    (customer) => customer.isActive,
  ).length;

  const inactiveCount = rawCustomers.length - activeCount;

  const pagination = listData?.pagination;

  const totalCount = pagination?.total ?? rawCustomers.length;

  const totalPages = Math.max(pagination?.last_page ?? 1, 1);

  const handleToggleStatus = (customer: Customer) => {
    updateStatus.mutate({
      id: customer.id,
      isActive: !customer.isActive,
    });
  };

  if (isLoading) {
    return <CustomersLoadingState />;
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-serif font-semibold tracking-tight">
            Customers
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage your customers and track account status.
          </p>
        </div>

        {/* Customer Statistics */}
        <CustomerStats
          total={totalCount}
          active={activeCount}
          inactive={inactiveCount}
          currentPage={page}
          totalPages={totalPages}
        />

        {/* Customer Table */}
        <CustomerTable
          customers={customers}
          totalCount={totalCount}
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          statusFilter={statusFilter}
          onStatusChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          onToggleStatus={handleToggleStatus}
          updating={updateStatus.isPending || isFetching}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </button>

              <button
                className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
