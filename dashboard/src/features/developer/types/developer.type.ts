export type DeveloperSeverity = "info" | "warning" | "error" | "critical";

export interface DeveloperHealth {
  backend: string;
  database: {
    status: string;
    dialect: string;
  };
  redis: {
    status: string;
  };
  uptimeSeconds: number;
  environment: string;
  version: string;
  checkedAt: string;
}

export interface DeveloperTelemetrySummary {
  totalRequests: number;
  failedRequests: number;
  serverErrors: number;
  errorRate: number;
  retainedEvents: number;
  retentionLimit: number;
  processStartedAt: string;
}

export interface DeveloperOverview {
  health: DeveloperHealth;
  telemetry: DeveloperTelemetrySummary;
  monitoring: {
    source: string;
    persistentLogsAvailable: boolean;
    backgroundJobsConfigured: boolean;
  };
}

export interface DeveloperEvent {
  id: number;
  kind: "api" | "system";
  timestamp: string;
  severity: DeveloperSeverity;
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  message: string;
}

export interface DeveloperEventPage {
  items: DeveloperEvent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  source?: string;
  persistentLogsAvailable?: boolean;
  summary?: DeveloperTelemetrySummary;
  observedRoutes?: Array<{ method: string; route: string }>;
}

export interface DeveloperEventFilters {
  search?: string;
  severity?: DeveloperSeverity | "";
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface DeveloperDatabaseMonitor {
  status: string;
  dialect: string;
  migrationTracking: string;
}

export interface DeveloperDatabaseHealth {
  status: string;
  responseTimeMs: number | null;
}

export interface DeveloperCacheStatus {
  status: string;
  managedNamespaces: string[];
  tokenRevocationRecordsExcluded: boolean;
}

export interface DeveloperCacheClearResult {
  deletedKeys: number;
  clearedNamespaces: string[];
  tokenRevocationRecordsExcluded: boolean;
}

export interface DeveloperApplicationConfig {
  environment: string;
  nodeVersion: string;
  platform: string;
  version: string;
  uptimeSeconds: number;
}

export interface DeveloperIntegrations {
  integrations: Array<{
    name: string;
    configured: boolean;
  }>;
}
