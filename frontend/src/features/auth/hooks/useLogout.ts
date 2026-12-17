"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { authKeys } from "@/features/lib/auth.key";
import { toast } from "@/components/ui/toast";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      queryClient.setQueryData(authKeys.me(), null);
      toast.add({
        title: "Logout successful",
        description: "Thanks for visiting AERO. Come back anytime!",
        type: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}
