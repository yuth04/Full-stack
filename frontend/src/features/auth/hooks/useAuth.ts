"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { authKeys } from "../lib/auth.key";
import { useAuthStore } from "../store/auth.store";

export function useAuth() {
  const setUser = useAuthStore((state) => state.setUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);

  const query = useQuery({
    queryKey: authKeys.me(),
    queryFn: authService.me,
    staleTime: 0,              
    refetchOnMount: "always",   
    refetchOnWindowFocus: true,
    retry: false,
  });

  React.useEffect(() => {
    if (query.isPending) return;

    if (query.isError) {
      setUser(null);
      setInitialized(true);
      return;
    }

    setUser(query.data ?? null);
    setInitialized(true);
  }, [query.data, query.isPending, query.isError, setUser, setInitialized]);

  const user = query.data ?? null;

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading: query.isPending,
    isInitialized: query.isFetched,
    refetch: query.refetch,
  };
}