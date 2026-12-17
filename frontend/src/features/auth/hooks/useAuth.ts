"use client";

import { useQuery } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { authKeys } from "@/features/lib/auth.key";

export function useAuth() {
  const query = useQuery({
    queryKey: authKeys.me(),
    queryFn: authService.me,
    staleTime: Infinity,
    retry: false,
  });

  return {
    user: query.data ?? null,
    isAuthenticated: Boolean(query.data),
    isLoading: query.isPending,
    isInitialized: !query.isPending,
    refetch: query.refetch,
  };
}
