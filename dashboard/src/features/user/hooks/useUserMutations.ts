import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { userKeys } from "../lib/query-keys";
import { roleKeys } from "@/features/roles/lib/query-keys";
import { assignUserRole } from "../api/user.api";

export function useAssignUserRole() {
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      assignUserRole(userId, roleId),

    onSuccess: async (_response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.all }),
        queryClient.invalidateQueries({ queryKey: roleKeys.all }),
      ]);

      if (user?.id === variables.userId) {
        try {
          await refreshUser();
        } catch (error) {
          toast.add({
            type: "error",
            title: "Access refresh failed",
            description:
              error instanceof Error
                ? error.message
                : "Refresh the page to reload access.",
          });
        }
      }

      toast.add({
        type: "success",
        title: "User role updated",
      });
    },

    onError: (error: Error) =>
      toast.add({
        type: "error",
        title: "Role assignment failed",
        description: error.message,
      }),
  });
}