"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";

import { RegisterPayload } from "../types/auth.types";
import { authKeys } from "../lib/auth.key";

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
