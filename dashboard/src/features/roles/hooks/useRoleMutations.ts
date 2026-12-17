import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { staffKeys } from "@/features/staff/lib/query-keys";
import {
  createRole,
  deleteRole,
  updateRole,
  updateRolePermissions,
} from "../api/role.api";
import { roleKeys } from "../lib/query-keys";
import type { RoleInput, RoleUpdateInput } from "../types/role.type";

const invalidateRoleData = async (queryClient: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: roleKeys.all }),
    queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  ]);

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RoleInput) => createRole(data),
    onSuccess: async () => {
      await invalidateRoleData(queryClient);
      toast.add({ type: "success", title: "Role created" });
    },
    onError: (error: Error) =>
      toast.add({ type: "error", title: "Role creation failed", description: error.message }),
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: RoleUpdateInput }) =>
      updateRole(id, data),
    onSuccess: async (_response, variables) => {
      await invalidateRoleData(queryClient);
      if (user?.role?.id === variables.id) {
        try {
          await refreshUser();
        } catch (error) {
          toast.add({
            type: "error",
            title: "Access refresh failed",
            description: error instanceof Error ? error.message : "Refresh the page to reload access.",
          });
        }
      }
      toast.add({ type: "success", title: "Role updated" });
    },
    onError: (error: Error) =>
      toast.add({ type: "error", title: "Role update failed", description: error.message }),
  });
}

export function useUpdateRolePermissions() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  return useMutation({
    mutationFn: ({
      id,
      permissionIds,
    }: {
      id: number;
      permissionIds: number[];
    }) => updateRolePermissions(id, permissionIds),
    onSuccess: async () => {
      await invalidateRoleData(queryClient);
      try {
        await refreshUser();
      } catch (error) {
        toast.add({
          type: "error",
          title: "Access refresh failed",
          description: error instanceof Error ? error.message : "Refresh the page to reload access.",
        });
      }
      toast.add({ type: "success", title: "Role permissions updated" });
    },
    onError: (error: Error) =>
      toast.add({
        type: "error",
        title: "Permission update failed",
        description: error.message,
      }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteRole(id),
    onSuccess: async () => {
      await invalidateRoleData(queryClient);
      toast.add({ type: "success", title: "Role deleted" });
    },
    onError: (error: Error) =>
      toast.add({ type: "error", title: "Role deletion failed", description: error.message }),
  });
}
