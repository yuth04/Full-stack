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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateRole, useUpdateRole } from "../hooks/useRoleMutations";
import type { ManagedRole } from "../types/role.type";

interface Props {
  open: boolean;
  role: ManagedRole | null;
  onOpenChange: (open: boolean) => void;
}

export function RoleFormDialog({ open, role, onOpenChange }: Props) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [error, setError] = React.useState("");
  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const isPending = createMutation.isPending || updateMutation.isPending;

  React.useEffect(() => {
    if (!open) return;
    setName(role?.name ?? "");
    setDescription(role?.description ?? "");
    setIsActive(role?.isActive ?? true);
    setError("");
  }, [open, role]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const normalizedName = name.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_-]{0,49}$/.test(normalizedName)) {
      setError("Use lowercase letters, numbers, hyphens, or underscores; start with a letter.");
      return;
    }
    if (description.length > 255) {
      setError("Description must be 255 characters or fewer.");
      return;
    }

    const data = {
      name: normalizedName,
      description: description.trim() || null,
      isActive,
    };
    const onSuccess = () => onOpenChange(false);
    const onError = (mutationError: Error) => setError(mutationError.message);

    if (role) {
      updateMutation.mutate(
        { id: role.id, data },
        { onSuccess, onError },
      );
    } else {
      createMutation.mutate(data, { onSuccess, onError });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{role ? "Edit role" : "Create role"}</DialogTitle>
          <DialogDescription>
            Role permissions are managed separately and can only include access
            that you are allowed to grant.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="role-name">Role name</Label>
            <Input
              id="role-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={50}
              autoComplete="off"
              disabled={isPending}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role-description">Description</Label>
            <Textarea
              id="role-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={255}
              disabled={isPending}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="role-active"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(checked === true)}
              disabled={isPending}
            />
            <Label htmlFor="role-active">Active</Label>
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : role ? "Save changes" : "Create role"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
