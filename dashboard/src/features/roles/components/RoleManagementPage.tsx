"use client";

import * as React from "react";
import {
  KeyRound,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/skeletons/PageSkeletons";

import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { useRoles } from "../hooks/useRoles";
import { useDeleteRole } from "../hooks/useRoleMutations";

import { RoleFormDialog } from "./RoleFormDialog";
import { RolePermissionsDialog } from "./RolePermissionsDialog";

import {
  ROLE_MANAGEMENT_PERMISSION,
  ROOT_PERMISSION,
  type ManagedRole,
} from "../types/role.type";

function RoleManagementLoadingState() {
  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {/* <PageHeaderSkeleton /> */}
      {/* <StatsGridSkeleton count={3} /> */}
      <TableSkeleton />
    </main>
  );
}

export function RoleManagementPage() {
  const [search, setSearch] = React.useState("");

  const [formRole, setFormRole] = React.useState<ManagedRole | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);

  const [permissionsRole, setPermissionsRole] =
    React.useState<ManagedRole | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<ManagedRole | null>(
    null,
  );

  const { can } = usePermissions();

  const { data, isLoading, isError, error, isFetching, refetch } =
    useRoles(search);

  const deleteMutation = useDeleteRole();

  const roles = data?.data ?? [];

  const openCreate = () => {
    setFormRole(null);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  if (isLoading) {
    return <RoleManagementLoadingState />;
  }

  return (
    <main className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-6 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight">
              Roles & Permissions
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage role access while preserving the protected system admin role.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          {can("role.create") && (
            <Button onClick={openCreate}>
              <Plus className="mr-2 size-4" />
              Create role
            </Button>
          )}
        </div>
      </div>

      {/* Roles Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All roles</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {roles.length} role
              {roles.length === 1 ? "" : "s"} available
            </p>
          </div>

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search role names..."
            aria-label="Search roles"
            className="sm:max-w-xs"
          />
        </div>

        <div className="p-3 sm:p-5">
          {isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-destructive">
                {error.message || "Unable to load roles."}
              </p>

              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {roles.length ? (
                    roles.map((role) => {
                      const systemRole = role.permissions.some(
                        (permission) =>
                          permission.name === ROOT_PERMISSION ||
                          permission.name === ROLE_MANAGEMENT_PERMISSION,
                      );

                      return (
                        <TableRow key={role.id}>
                          <TableCell className="font-medium">
                            <span className="inline-flex items-center gap-2">
                              {role.name}

                              {systemRole && (
                                <Badge variant="secondary">System role</Badge>
                              )}
                            </span>
                          </TableCell>

                          <TableCell className="max-w-sm truncate text-muted-foreground">
                            {role.description || "—"}
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant={role.isActive ? "default" : "secondary"}
                            >
                              {role.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>

                          <TableCell>{role.permissions.length}</TableCell>

                          <TableCell>
                            <div className="flex justify-end gap-2">
                              {!systemRole &&
                                can("role.assign_permissions") && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setPermissionsRole(role)}
                                  >
                                    <KeyRound className="mr-1 size-4" />
                                    Permissions
                                  </Button>
                                )}

                              {!systemRole && can("role.update") && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setFormRole(role);
                                    setFormOpen(true);
                                  }}
                                >
                                  Edit
                                </Button>
                              )}

                              {!systemRole && can("role.delete") && (
                                <Button
                                  size="icon-sm"
                                  variant="destructive"
                                  aria-label={`Delete ${role.name} role`}
                                  onClick={() => setDeleteTarget(role)}
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              )}

                              {systemRole && (
                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                  <Users className="size-4" />
                                  Protected
                                </span>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No roles found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </section>

      {/* Create / Edit Role Dialog */}
      <RoleFormDialog
        open={formOpen}
        role={formRole}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setFormRole(null);
        }}
      />

      {/* Role Permissions Dialog */}
      <RolePermissionsDialog
        open={permissionsRole !== null}
        role={permissionsRole}
        onOpenChange={(open) => !open && setPermissionsRole(null)}
      />

      {/* Delete Role Confirmation Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {deleteTarget?.name}?</DialogTitle>

            <DialogDescription>
              Roles assigned to users cannot be deleted. This action does not
              delete or change any user accounts.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete role"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
