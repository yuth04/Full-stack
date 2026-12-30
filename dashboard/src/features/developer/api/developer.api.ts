import { api } from "@/api/client";
import type { ApiSuccess } from "@/types/api";
import type {
  DeveloperApplicationConfig,
  DeveloperCacheClearResult,
  DeveloperCacheStatus,
  DeveloperDatabaseHealth,
  DeveloperDatabaseMonitor,
  DeveloperEventFilters,
  DeveloperEventPage,
  DeveloperHealth,
  DeveloperIntegrations,
  DeveloperOverview,
} from "../types/developer.type";

const BASE_PATH = "/dashboard/developer-tools";

export const fetchDeveloperOverview = () =>
  api.get<never, ApiSuccess<DeveloperOverview>>(`${BASE_PATH}/overview`);

export const fetchDeveloperHealth = () =>
  api.get<never, ApiSuccess<DeveloperHealth>>(`${BASE_PATH}/health`);

export const fetchDeveloperLogs = (filters: DeveloperEventFilters) =>
  api.get<never, ApiSuccess<DeveloperEventPage>>(`${BASE_PATH}/logs`, {
    params: filters,
  });

export const fetchDeveloperApiActivity = (filters: DeveloperEventFilters) =>
  api.get<never, ApiSuccess<DeveloperEventPage>>(`${BASE_PATH}/api-monitor`, {
    params: filters,
  });

export const fetchDeveloperApiErrors = (filters: DeveloperEventFilters) =>
  api.get<never, ApiSuccess<DeveloperEventPage>>(`${BASE_PATH}/api-errors`, {
    params: filters,
  });

export const fetchDeveloperDatabase = () =>
  api.get<never, ApiSuccess<DeveloperDatabaseMonitor>>(`${BASE_PATH}/database`);

export const fetchDeveloperDatabaseHealth = () =>
  api.get<never, ApiSuccess<DeveloperDatabaseHealth>>(
    `${BASE_PATH}/database/health`,
  );

export const fetchDeveloperCache = () =>
  api.get<never, ApiSuccess<DeveloperCacheStatus>>(`${BASE_PATH}/cache`);

export const clearDeveloperCache = () =>
  api.post<never, ApiSuccess<DeveloperCacheClearResult>>(
    `${BASE_PATH}/cache/clear`,
  );

export const fetchDeveloperConfig = () =>
  api.get<never, ApiSuccess<DeveloperApplicationConfig>>(`${BASE_PATH}/config`);

export const fetchDeveloperIntegrations = () =>
  api.get<never, ApiSuccess<DeveloperIntegrations>>(`${BASE_PATH}/integrations`);
