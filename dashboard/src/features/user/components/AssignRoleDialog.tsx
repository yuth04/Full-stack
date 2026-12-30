"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

import { useAuth } from "@/features/auth/components/AuthProvider";
import { useAssignUserRole } from "../hooks/useUserMutations";

import {
  ROLE_MANAGEMENT_PERMISSION,
  ROOT_PERMISSION,
  type ManagedRole,
} from "@/features/roles/types/role.type";

import type { User } from "../types/user.type";

interface AssignRoleDialogProps {
  user: User | null;
  roles: ManagedRole[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssignRoleDialog({
  user,
  roles,
  open,
  onOpenChange,
}: AssignRoleDialogProps) {
  const [roleId, setRoleId] = React.useState("");
  const [error, setError] = React.useState("");

  const mutation = useAssignUserRole();
  const { user: actor } = useAuth();
  const actorPermissions = actor?.permissions ?? [];
  const isRootActor = actorPermissions.includes(ROOT_PERMISSION);
  const canManageRoles =
    isRootActor || actorPermissions.includes(ROLE_MANAGEMENT_PERMISSION);
  const assignableRoles = roles.filter(
    (role) =>
      role.isActive &&
      (!role.permissions.some(
        (permission) =>
          permission.name === ROOT_PERMISSION ||
          permission.name === ROLE_MANAGEMENT_PERMISSION,
      ) ||
        canManageRoles),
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

    if (
      !user ||
      !Number.isSafeInteger(Number(roleId)) ||
      Number(roleId) <= 0 ||
      !assignableRoles.some((role) => String(role.id) === roleId)
    ) {
      setError("Select an active role.");
      return;
    }

    setError("");

    mutation.mutate(
      {
        userId: user.id,
        roleId: Number(roleId),
      },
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
            <Label htmlFor="user-role">Role</Label>

            <Select
              value={roleId}
              onValueChange={(value) => setRoleId(value ?? "")}
            >
              <SelectTrigger id="user-role" className="w-full">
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

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={mutation.isPending || !assignableRoles.length}
            >
              {mutation.isPending ? "Saving..." : "Save role"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
