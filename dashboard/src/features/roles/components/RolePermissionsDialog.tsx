"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { usePermissionsList } from "../hooks/useRoles";
import { useUpdateRolePermissions } from "../hooks/useRoleMutations";
import {
  ROLE_MANAGEMENT_PERMISSION,
  ROOT_PERMISSION,
  type ManagedRole,
} from "../types/role.type";

interface Props {
  open: boolean;
  role: ManagedRole | null;
  onOpenChange: (open: boolean) => void;
}

export function RolePermissionsDialog({ open, role, onOpenChange }: Props) {
  const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
  const [error, setError] = React.useState("");
  const { can } = usePermissions();
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error: queryError,
  } = usePermissionsList(open);
  const mutation = useUpdateRolePermissions();
  const groups = data?.data ?? [];
  const canAssignUnheldPermissions = can(ROOT_PERMISSION);

  React.useEffect(() => {
    if (!open || !role) return;
    setSelectedIds(role.permissionIds);
    setError("");
  }, [open, role]);

  const togglePermission = (permissionId: number, checked: boolean) => {
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, permissionId])]
        : current.filter((id) => id !== permissionId),
    );
  };

  const setModulePermissions = (
    permissionIds: number[],
    select: boolean,
  ) => {
    setSelectedIds((current) =>
      select
        ? [...new Set([...current, ...permissionIds])]
        : current.filter((id) => !permissionIds.includes(id)),
    );
  };

  const handleSave = () => {
    if (!role) return;
    setError("");
    mutation.mutate(
      { id: role.id, permissionIds: selectedIds },
      {
        onSuccess: () => onOpenChange(false),
        onError: (mutationError) => setError(mutationError.message),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Permissions for {role?.name}</DialogTitle>
          <DialogDescription>
            {canAssignUnheldPermissions
              ? "Assign any registered permission to this role. The system-managed administrator capability cannot be delegated."
              : "You may grant only permissions assigned to your own role. Existing permissions you cannot grant may be removed."}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selectedIds.length} permission{selectedIds.length === 1 ? "" : "s"} selected
        </p>
        {isLoading || isFetching ? (
          <div className="space-y-3">
            <div className="h-16 animate-pulse rounded-lg bg-muted" />
            <div className="h-16 animate-pulse rounded-lg bg-muted" />
          </div>
        ) : isError ? (
          <p role="alert" className="text-sm text-destructive">
            {queryError.message}
          </p>
        ) : (
          <div className="space-y-4">
            {groups.map(({ module, permissions: groupPermissions }) => {
              const moduleIds = groupPermissions.map((permission) => permission.id);
              const assignableIds = groupPermissions
                .filter(
                  (permission) =>
                  permission.name !== ROOT_PERMISSION &&
                  permission.name !== ROLE_MANAGEMENT_PERMISSION &&
                    (canAssignUnheldPermissions || can(permission.name)),
                )
                .map((permission) => permission.id);
              const allAssignableSelected = assignableIds.length > 0 &&
                assignableIds.every((id) => selectedIds.includes(id));

              return (
                <section key={module} className="rounded-lg border p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold capitalize">
                      {module.replace(/_/g, " ")}
                    </h3>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={
                          mutation.isPending ||
                          !assignableIds.length ||
                          allAssignableSelected
                        }
                        onClick={() => setModulePermissions(assignableIds, true)}
                      >
                        Select all
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={
                          mutation.isPending ||
                          !moduleIds.some((id) => selectedIds.includes(id))
                        }
                        onClick={() => setModulePermissions(moduleIds, false)}
                      >
                        Deselect all
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {groupPermissions.map((permission) => {
                      const checked = selectedIds.includes(permission.id);
                      const isSystemCapability =
                        permission.name === ROOT_PERMISSION ||
                        permission.name === ROLE_MANAGEMENT_PERMISSION;
                      return (
                        <div key={permission.id} className="flex items-start gap-2">
                          <Checkbox
                            id={`permission-${permission.id}`}
                            checked={checked}
                            onCheckedChange={(value) =>
                              togglePermission(permission.id, value === true)
                            }
                            disabled={
                              mutation.isPending ||
                              isSystemCapability ||
                              (!canAssignUnheldPermissions &&
                                !can(permission.name) &&
                                !checked)
                            }
                          />
                          <Label
                            htmlFor={`permission-${permission.id}`}
                            className="grid gap-0.5"
                          >
                            <span className="font-medium">{permission.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {isSystemCapability
                                ? "System-managed permission; not assignable to other roles."
                                : permission.description}
                            </span>
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={mutation.isPending || isLoading || isFetching || isError}
          >
            {mutation.isPending ? "Saving..." : "Save permissions"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
