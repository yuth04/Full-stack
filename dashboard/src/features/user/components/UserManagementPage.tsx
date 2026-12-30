"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useRoles } from "@/features/roles/hooks/useRoles";

import { useUsers } from "../hooks/useUser";
import type { User } from "../types/user.type";

import { UsersHeader } from "./UsersHeader";
import { UsersTable } from "./UsersTable";
import { UsersPagination } from "./UsersPagination";
import { AssignRoleDialog } from "./AssignRoleDialog";

const PAGE_SIZE = 10;

export function UsersManagementPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);

  const { can } = usePermissions();
  const { user: actor } = useAuth();

  const canAssignRole = can("user.assign_role");

  const { data, isLoading, isError, error, isFetching, refetch } = useUsers(
    page,
    PAGE_SIZE,
  );

  const {
    data: rolesResponse,
    isLoading: isLoadingRoles,
    isError: isRolesError,
  } = useRoles("", canAssignRole);

  // Match backend response: data.data.items
  const users = data?.data?.items ?? [];
  const roles = rolesResponse?.data ?? [];

  const normalizedSearch = search.trim().toLowerCase();

  const filteredUsers = users.filter((user) => {
    const searchable = `${user.firstName ?? ""} ${user.lastName ?? ""} ${user.email ?? ""}`;

    return searchable.toLowerCase().includes(normalizedSearch);
  });

  // Match backend response: data.data.pagination.totalPages
  const totalPages = Math.max(data?.data?.pagination?.totalPages ?? 1, 1);

  React.useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <UsersHeader
        search={search}
        onSearchChange={setSearch}
        onRefresh={() => refetch()}
        isFetching={isFetching}
      />

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="p-3 sm:p-5">
          {isLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-muted/40" />
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-destructive">
                {error instanceof Error
                  ? error.message
                  : "Failed to load users."}
              </p>

              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : (
            <>
              {canAssignRole && isRolesError && (
                <p role="alert" className="mb-3 text-sm text-destructive">
                  Role options could not be loaded.
                </p>
              )}

              <UsersTable
                users={filteredUsers}
                canAssignRole={canAssignRole}
                currentUserId={actor?.id}
                isLoadingRoles={isLoadingRoles}
                isRolesError={isRolesError}
                onAssignRole={setSelectedUser}
              />

              <UsersPagination
                page={page}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>

      <AssignRoleDialog
        user={selectedUser}
        roles={roles}
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      />
    </main>
  );
}
