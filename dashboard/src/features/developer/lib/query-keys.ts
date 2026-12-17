import type { DeveloperEventFilters } from "../types/developer.type";

export const developerKeys = {
  all: ["developer-tools"] as const,
  overview: () => [...developerKeys.all, "overview"] as const,
  health: () => [...developerKeys.all, "health"] as const,
  logs: (filters: DeveloperEventFilters) =>
    [...developerKeys.all, "logs", filters] as const,
  apiActivity: (filters: DeveloperEventFilters) =>
    [...developerKeys.all, "api-activity", filters] as const,
  apiErrors: (filters: DeveloperEventFilters) =>
    [...developerKeys.all, "api-errors", filters] as const,
  database: () => [...developerKeys.all, "database"] as const,
  databaseHealth: () => [...developerKeys.all, "database-health"] as const,
  cache: () => [...developerKeys.all, "cache"] as const,
  config: () => [...developerKeys.all, "config"] as const,
  integrations: () => [...developerKeys.all, "integrations"] as const,
};
