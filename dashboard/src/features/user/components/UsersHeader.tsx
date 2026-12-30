
"use client";

import { RefreshCw, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface UsersHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  isFetching: boolean;
}

export function UsersHeader({
  search,
  onSearchChange,
  onRefresh,
  isFetching,
}: UsersHeaderProps) {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <UsersRound className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">
              Users Management
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Review accounts and assign roles to control access.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={onRefresh}
          disabled={isFetching}
        >
          <RefreshCw
            className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Accounts</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Search accounts on the current page.
          </p>
        </div>

        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name or email..."
          aria-label="Search accounts on this page"
          className="sm:max-w-xs"
        />
      </div>
    </>
  );
}
