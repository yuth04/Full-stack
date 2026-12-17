"use client";

import * as React from "react";
import { RefreshCw, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useRoles } from "@/features/roles/hooks/useRoles";
import {
  ROLE_MANAGEMENT_PERMISSION,
  ROOT_PERMISSION,
  type ManagedRole,
} from "@/features/roles/types/role.type";
import { useAssignStaffRole } from "../hooks/useStaffMutations";
import { useStaff } from "../hooks/useStaff";
import type { StaffUser } from "../types/staff.type";

const PAGE_SIZE = 10;

function AssignRoleDialog({
  user,
  roles,
  open,
  onOpenChange,
}: {
  user: StaffUser | null;
  roles: ManagedRole[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [roleId, setRoleId] = React.useState("");
  const [error, setError] = React.useState("");
  const mutation = useAssignStaffRole();
  const { user: actor } = useAuth();
  const assignableRoles = roles.filter(
    (role) =>
      role.isActive &&
      (!role.permissions.some((permission) =>
        permission.name === ROOT_PERMISSION ||
        permission.name === ROLE_MANAGEMENT_PERMISSION) ||
        actor?.permissions.includes(ROLE_MANAGEMENT_PERMISSION)),
  );
  const selectedRoleName =
    roles.find((role) => String(role.id) === roleId)?.name ?? user?.role?.name;

  React.useEffect(() => {
    if (!open || !user) return;
    setRoleId(user.role ? String(user.role.id) : "");
    setError("");
  }, [open, user]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !Number.isSafeInteger(Number(roleId)) || Number(roleId) <= 0) {
      setError("Select an active role.");
      return;
    }
    setError("");
    mutation.mutate(
      { userId: user.id, roleId: Number(roleId) },
      {
        onSuccess: () => onOpenChange(false),
        onError: (mutationError) => setError(mutationError.message),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign role</DialogTitle>
          <DialogDescription>
            Choose a role for {user?.firstName} {user?.lastName}. You cannot
            assign permissions outside your own access.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="staff-role">Role</Label>
            <Select value={roleId} onValueChange={(value) => setRoleId(value ?? "")}>
              <SelectTrigger id="staff-role" className="w-full">
                <SelectValue placeholder="Select a role">
                  {selectedRoleName}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {assignableRoles.map((role) => (
                  <SelectItem key={role.id} value={String(role.id)}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending || !assignableRoles.length}>
              {mutation.isPending ? "Saving..." : "Save role"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StaffManagementPage() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [selectedUser, setSelectedUser] = React.useState<StaffUser | null>(null);
  const { can } = usePermissions();
  const { user: actor } = useAuth();
  const canAssignRole = can("user.assign_role");
  const { data, isLoading, isError, error, isFetching, refetch } =
    useStaff(page, PAGE_SIZE);
  const {
    data: rolesResponse,
    isLoading: isLoadingRoles,
    isError: isRolesError,
  } = useRoles("", canAssignRole);
  const users = data?.data ?? [];
  const filteredUsers = users.filter((user) =>
    `${user.firstName ?? ""} ${user.lastName ?? ""} ${user.email}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const roles = rolesResponse?.data ?? [];
  const totalPages = Math.max(data?.pagination.last_page ?? 1, 1);

  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <UsersRound className="size-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Staff & Users</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Review accounts and assign a single role to control access.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Accounts</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Search the current page; use pagination to browse more accounts.
            </p>
          </div>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email..."
            aria-label="Search accounts on this page"
            className="sm:max-w-xs"
          />
        </div>
        <div className="p-3 sm:p-5">
          {isLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-muted/40" />
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-destructive">{error.message}</p>
              <Button variant="outline" onClick={() => refetch()}>Try again</Button>
            </div>
          ) : (
            <>
              {canAssignRole && isRolesError && (
                <p role="alert" className="mb-3 text-sm text-destructive">
                  Role options could not be loaded.
                </p>
              )}
              <div className="overflow-hidden rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      {canAssignRole && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length ? filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">
                          {[user.firstName, user.lastName].filter(Boolean).join(" ") || "—"}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.role?.name ?? "Unassigned"}</TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "secondary"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        {canAssignRole && (
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedUser(user)}
                              disabled={
                                user.id === actor?.id ||
                                isLoadingRoles ||
                                isRolesError
                              }
                              title={
                                user.id === actor?.id
                                  ? "You cannot change your own role."
                                  : undefined
                              }
                            >
                              {user.id === actor?.id ? "Your account" : "Assign role"}
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell
                          colSpan={canAssignRole ? 5 : 4}
                          className="h-24 text-center text-muted-foreground"
                        >
                          No users found on this page.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                  {isFetching && <span className="ml-2">· updating...</span>}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((current) => current - 1)}
                    disabled={page <= 1 || isFetching}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= totalPages || isFetching}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
      <AssignRoleDialog
        user={selectedUser}
        roles={roles}
        open={selectedUser !== null}
        onOpenChange={(open) => !open && setSelectedUser(null)}
      />
    </main>
  );
}
