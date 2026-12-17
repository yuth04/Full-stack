"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import {
  useDeveloperApiActivity,
  useDeveloperApiErrors,
  useDeveloperCache,
  useDeveloperConfig,
  useDeveloperDatabase,
  useDeveloperDatabaseHealth,
  useDeveloperHealth,
  useDeveloperIntegrations,
  useDeveloperLogs,
  useDeveloperOverview,
} from "../hooks/useDeveloperTools";
import type { DeveloperEventFilters, DeveloperSeverity } from "../types/developer.type";
import type { DeveloperEventFiltersProps } from "./DeveloperEventFilters";
import { DeveloperApiMonitorSection } from "./sections/DeveloperApiMonitorSection";
import { DeveloperCacheSection } from "./sections/DeveloperCacheSection";
import { DeveloperConfigSection } from "./sections/DeveloperConfigSection";
import { DeveloperDashboardSection } from "./sections/DeveloperDashboardSection";
import { DeveloperDatabaseSection } from "./sections/DeveloperDatabaseSection";
import { DeveloperHealthSection } from "./sections/DeveloperHealthSection";
import { DeveloperIntegrationsSection } from "./sections/DeveloperIntegrationsSection";
import { DeveloperLogsSection } from "./sections/DeveloperLogsSection";

export type DeveloperSection =
  | "dashboard"
  | "health"
  | "logs"
  | "api-monitor"
  | "database"
  | "cache"
  | "config"
  | "integrations";

const SECTION_COPY: Record<DeveloperSection, { title: string; description: string }> = {
  dashboard: {
    title: "Developer Dashboard",
    description: "Technical status and request metrics for this application process.",
  },
  health: {
    title: "System Health",
    description: "Application, database, and Redis availability checks.",
  },
  logs: {
    title: "System Logs",
    description: "Recent sanitized API and approved system events retained in memory.",
  },
  "api-monitor": {
    title: "API Monitor",
    description: "Observed route activity, response times, and failed requests.",
  },
  database: {
    title: "Database Monitor",
    description: "Safe connectivity details only; no SQL console or raw database access.",
  },
  cache: {
    title: "Redis & Cache",
    description: "Redis availability and approved application cache namespaces.",
  },
  config: {
    title: "Application Configuration",
    description: "Non-sensitive runtime and application version information.",
  },
  integrations: {
    title: "Integrations",
    description: "Whether supported integrations have configuration present.",
  },
};

const filtersForRequest = (
  search: string,
  severity: DeveloperSeverity | "",
  from: string,
  to: string,
  page: number,
): DeveloperEventFilters => ({
  search: search.trim() || undefined,
  severity: severity || undefined,
  from: from ? `${from}T00:00:00.000Z` : undefined,
  to: to ? `${to}T23:59:59.999Z` : undefined,
  page,
  limit: 25,
});

export function DeveloperToolsPage({ section }: { section: DeveloperSection }) {
  const [search, setSearch] = React.useState("");
  const [severity, setSeverity] = React.useState<DeveloperSeverity | "">("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [page, setPage] = React.useState(1);
  const { can } = usePermissions();
  const canViewSystemOverview = can("dashboard.view_system");
  const canViewDatabaseHealth = can("system.database.health.view");
  const canSearchLogs = can("system.logs.search");
  const canViewApiErrors = can("system.api.errors.view");

  const filters = React.useMemo(
    () => filtersForRequest(search, severity, from, to, page),
    [search, severity, from, to, page],
  );
  const logFilters = React.useMemo(
    () => canSearchLogs ? filters : { ...filters, search: undefined },
    [canSearchLogs, filters],
  );

  const overview = useDeveloperOverview(section === "dashboard" && canViewSystemOverview);
  const health = useDeveloperHealth(section === "health");
  const logs = useDeveloperLogs(logFilters, section === "logs");
  const apiActivity = useDeveloperApiActivity(filters, section === "api-monitor");
  const apiErrors = useDeveloperApiErrors(
    { page: 1, limit: 5 },
    canViewApiErrors &&
      ((section === "dashboard" && canViewSystemOverview) || section === "api-monitor"),
  );
  const database = useDeveloperDatabase(section === "database");
  const databaseHealth = useDeveloperDatabaseHealth(
    section === "database" && canViewDatabaseHealth,
  );
  const cache = useDeveloperCache(section === "cache");
  const config = useDeveloperConfig(section === "config");
  const integrations = useDeveloperIntegrations(section === "integrations");
  const copy = SECTION_COPY[section];
  const currentQuery = {
    dashboard: overview,
    health,
    logs,
    "api-monitor": apiActivity,
    database,
    cache,
    config,
    integrations,
  }[section];

  const refreshCurrent = () => {
    void currentQuery.refetch();
    if (section === "database" && canViewDatabaseHealth) {
      void databaseHealth.refetch();
    }
    if (section === "dashboard" && canViewSystemOverview && canViewApiErrors) {
      void apiErrors.refetch();
    }
  };
  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const updateSeverity = (value: DeveloperSeverity | "") => {
    setSeverity(value);
    setPage(1);
  };
  const updateFrom = (value: string) => {
    setFrom(value);
    setPage(1);
  };
  const updateTo = (value: string) => {
    setTo(value);
    setPage(1);
  };
  const eventFilterProps: DeveloperEventFiltersProps = {
    search,
    onSearchChange: updateSearch,
    severity,
    onSeverityChange: updateSeverity,
    from,
    onFromChange: updateFrom,
    to,
    onToChange: updateTo,
  };
  const logFilterProps = { ...eventFilterProps, showSearch: canSearchLogs };

  return (
    <main className="min-w-0 flex-1 space-y-6 p-4 md:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Developer Tools</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{copy.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
        </div>
        <Button
          variant="outline"
          onClick={refreshCurrent}
          disabled={
            currentQuery.isFetching ||
            (section === "dashboard" && !canViewSystemOverview)
          }
        >
          <RefreshCw className={`mr-2 size-4 ${currentQuery.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </header>

      {section === "dashboard" && !canViewSystemOverview && (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            You do not have permission to view system overview data.
          </CardContent>
        </Card>
      )}
      {section === "dashboard" && canViewSystemOverview && (
        <DeveloperDashboardSection
          data={overview.data?.data}
          isLoading={overview.isLoading}
          isError={overview.isError}
          error={overview.error}
          onRetry={() => void overview.refetch()}
          canViewApiErrors={canViewApiErrors}
          apiErrors={apiErrors.data?.data.items}
          apiErrorsLoading={apiErrors.isLoading}
          apiErrorsError={apiErrors.isError}
        />
      )}
      {section === "health" && (
        <DeveloperHealthSection
          data={health.data?.data}
          isLoading={health.isLoading}
          isError={health.isError}
          error={health.error}
          onRetry={() => void health.refetch()}
        />
      )}
      {section === "logs" && (
        <DeveloperLogsSection
          data={logs.data?.data}
          isLoading={logs.isLoading}
          isError={logs.isError}
          error={logs.error}
          onRetry={() => void logs.refetch()}
          filters={logFilterProps}
          onPageChange={setPage}
        />
      )}
      {section === "api-monitor" && (
        <DeveloperApiMonitorSection
          data={apiActivity.data?.data}
          isLoading={apiActivity.isLoading}
          isError={apiActivity.isError}
          error={apiActivity.error}
          onRetry={() => void apiActivity.refetch()}
          filters={eventFilterProps}
          onPageChange={setPage}
          canViewApiErrors={canViewApiErrors}
          apiErrors={apiErrors.data?.data.items}
          apiErrorsLoading={apiErrors.isLoading}
          apiErrorsError={apiErrors.isError}
        />
      )}
      {section === "database" && (
        <DeveloperDatabaseSection
          data={database.data?.data}
          health={canViewDatabaseHealth ? databaseHealth.data?.data : undefined}
          isLoading={database.isLoading || (canViewDatabaseHealth && databaseHealth.isLoading)}
          isError={database.isError || (canViewDatabaseHealth && databaseHealth.isError)}
          error={database.error ?? (canViewDatabaseHealth ? databaseHealth.error : undefined)}
          onRetry={() => {
            void database.refetch();
            if (canViewDatabaseHealth) void databaseHealth.refetch();
          }}
        />
      )}
      {section === "cache" && (
        <DeveloperCacheSection
          data={cache.data?.data}
          isLoading={cache.isLoading}
          isError={cache.isError}
          error={cache.error}
          onRetry={() => void cache.refetch()}
          canClearCache={can("system.cache.clear")}
        />
      )}
      {section === "config" && (
        <DeveloperConfigSection
          data={config.data?.data}
          isLoading={config.isLoading}
          isError={config.isError}
          error={config.error}
          onRetry={() => void config.refetch()}
        />
      )}
      {section === "integrations" && (
        <DeveloperIntegrationsSection
          data={integrations.data?.data}
          isLoading={integrations.isLoading}
          isError={integrations.isError}
          error={integrations.error}
          onRetry={() => void integrations.refetch()}
        />
      )}
    </main>
  );
}
