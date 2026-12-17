"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { authKeys } from "@/features/lib/auth.key";
import { RegisterPayload } from "../types/auth.types";

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}
export function useVerifyRegisterOtp() {
  return useMutation({
    mutationFn: (payload: { email: string; otp: string }) =>
      authService.verifyRegisterOtp(payload),
  });
}
