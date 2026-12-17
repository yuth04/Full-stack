import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { assignStaffRole } from "../api/staff.api";
import { staffKeys } from "../lib/query-keys";
import { roleKeys } from "@/features/roles/lib/query-keys";

export function useAssignStaffRole() {
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      assignStaffRole(userId, roleId),
    onSuccess: async (_response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: staffKeys.all }),
        queryClient.invalidateQueries({ queryKey: roleKeys.all }),
      ]);
      if (user?.id === variables.userId) {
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
      toast.add({ type: "success", title: "User role updated" });
    },
    onError: (error: Error) =>
      toast.add({
        type: "error",
        title: "Role assignment failed",
        description: error.message,
      }),
  });
}
