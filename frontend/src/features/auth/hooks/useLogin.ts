"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { authService } from "../services/auth.service";
import type { LoginPayload } from "../types/auth.types";
import { authKeys } from "../lib/auth.key";
import { useAuthStore } from "../store/auth.store";

type ApiError = AxiosError<{ message?: string }>;

export function useLogin() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<Awaited<ReturnType<typeof authService.login>>, ApiError, LoginPayload>({
    mutationFn: (payload) => authService.login(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}