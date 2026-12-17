"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import {
  clearDeveloperCache,
  fetchDeveloperApiActivity,
  fetchDeveloperApiErrors,
  fetchDeveloperCache,
  fetchDeveloperConfig,
  fetchDeveloperDatabase,
  fetchDeveloperDatabaseHealth,
  fetchDeveloperHealth,
  fetchDeveloperIntegrations,
  fetchDeveloperLogs,
  fetchDeveloperOverview,
} from "../api/developer.api";
import { developerKeys } from "../lib/query-keys";
import type { DeveloperEventFilters } from "../types/developer.type";

export function useDeveloperOverview(enabled = true) {
  return useQuery({
    queryKey: developerKeys.overview(),
    queryFn: fetchDeveloperOverview,
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeveloperHealth(enabled = true) {
  return useQuery({
    queryKey: developerKeys.health(),
    queryFn: fetchDeveloperHealth,
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeveloperLogs(
  filters: DeveloperEventFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: developerKeys.logs(filters),
    queryFn: () => fetchDeveloperLogs(filters),
    enabled,
  });
}

export function useDeveloperApiActivity(
  filters: DeveloperEventFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: developerKeys.apiActivity(filters),
    queryFn: () => fetchDeveloperApiActivity(filters),
    enabled,
    refetchInterval: 15_000,
  });
}

export function useDeveloperApiErrors(
  filters: DeveloperEventFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: developerKeys.apiErrors(filters),
    queryFn: () => fetchDeveloperApiErrors(filters),
    enabled,
    refetchInterval: 15_000,
  });
}

export function useDeveloperDatabase(enabled = true) {
  return useQuery({
    queryKey: developerKeys.database(),
    queryFn: fetchDeveloperDatabase,
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeveloperDatabaseHealth(enabled = true) {
  return useQuery({
    queryKey: developerKeys.databaseHealth(),
    queryFn: fetchDeveloperDatabaseHealth,
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeveloperCache(enabled = true) {
  return useQuery({
    queryKey: developerKeys.cache(),
    queryFn: fetchDeveloperCache,
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeveloperConfig(enabled = true) {
  return useQuery({
    queryKey: developerKeys.config(),
    queryFn: fetchDeveloperConfig,
    enabled,
  });
}

export function useDeveloperIntegrations(enabled = true) {
  return useQuery({
    queryKey: developerKeys.integrations(),
    queryFn: fetchDeveloperIntegrations,
    enabled,
  });
}

export function useClearDeveloperCache() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clearDeveloperCache,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: developerKeys.cache() }),
        queryClient.invalidateQueries({ queryKey: developerKeys.overview() }),
        queryClient.invalidateQueries({ queryKey: developerKeys.logs({}) }),
      ]);
      toast.add({
        type: "success",
        title: "Application cache cleared",
        description: "Approved application caches were cleared.",
      });
    },
    onError: (error: Error) => {
      toast.add({
        type: "error",
        title: "Cache clear failed",
        description: error.message,
      });
    },
  });
}
