"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import type { RegisterPayload } from "../types/auth.types";
import { authKeys } from "../lib/auth.key";

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
  });
}

export function useVerifyRegisterOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { email: string; otp: string }) =>
      authService.verifyRegisterOtp(payload),
    onSuccess: (response) => {
      const user =
        response && typeof response === "object" && "data" in response
          ? (response as { data?: { user?: unknown } }).data?.user
          : response;

      if (user) {
        queryClient.setQueryData(authKeys.me(), user);
      } else {
        queryClient.invalidateQueries({ queryKey: authKeys.me() });
      }

      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}
