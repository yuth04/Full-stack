"use client";

import * as React from "react";
import { Check, Search, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomerSearch } from "../hooks/usePos";
import type { PosCustomer } from "../types/pos";

interface CustomerSelectorProps {
  selected: PosCustomer | null;
  canReadCustomers: boolean;
  onSelect: (customer: PosCustomer | null) => void;
}

export function CustomerSelector({
  selected,
  canReadCustomers,
  onSelect,
}: CustomerSelectorProps) {
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const query = useCustomerSearch(debouncedSearch, canReadCustomers);
  const customers = query.data?.data ?? [];

  if (!canReadCustomers) {
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-background p-3 text-sm text-muted-foreground">
        <UserRound className="size-4 shrink-0" />
        <span>Walk-in customer</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {selected ? (
        <div className="flex items-center justify-between rounded-xl border bg-background p-3 shadow-xs">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {selected.firstName} {selected.lastName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {selected.email}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Clear selected customer"
            onClick={() => onSelect(null)}
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find customer by name or email"
              className="rounded-xl bg-background pl-9"
              aria-label="Search customers"
            />
          </div>

          {query.isError && (
            <p className="text-xs text-destructive">{query.error.message}</p>
          )}

          {search.trim() && (
            <div className="max-h-44 overflow-y-auto rounded-xl border bg-background shadow-sm">
              {query.isLoading ? (
                <p className="p-3 text-sm text-muted-foreground">
                  Searching customers…
                </p>
              ) : customers.length ? (
                customers.map((customer) => (
                  <button
                    type="button"
                    key={customer.id}
                    className="flex w-full items-center justify-between border-b p-3 text-left transition-colors last:border-0 hover:bg-muted/70"
                    onClick={() => {
                      onSelect(customer);
                      setSearch("");
                    }}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {customer.firstName} {customer.lastName}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {customer.email}
                      </span>
                    </span>
                    <Check className="ml-2 size-4 shrink-0 text-muted-foreground" />
                  </button>
                ))
              ) : (
                <p className="p-3 text-sm text-muted-foreground">
                  No customers found.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}