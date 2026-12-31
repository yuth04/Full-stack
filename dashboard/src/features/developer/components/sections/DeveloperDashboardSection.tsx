import { Activity, Database, HardDrive, Server } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  DeveloperEvent,
  DeveloperOverview,
} from "../../types/developer.type";
import { DeveloperEventTable } from "../DeveloperEventTable";
import { formatUptime, MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperDashboardSectionProps {
  data?: DeveloperOverview;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  canViewApiErrors: boolean;
  apiErrors?: DeveloperEvent[];
  apiErrorsLoading: boolean;
  apiErrorsError: boolean;
}

export function DeveloperDashboardSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  canViewApiErrors,
  apiErrors,
  apiErrorsLoading,
  apiErrorsError,
}: DeveloperDashboardSectionProps) {
  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
    >
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <MetricCard
              title="Backend API"
              value="Running"
              icon={<Server className="size-4" />}
            />
            <MetricCard
              title="Database"
              value={data.health.database.status}
              description={data.health.database.dialect}
              icon={<Database className="size-4" />}
            />
            <MetricCard
              title="Redis"
              value={data.health.redis.status}
              icon={<HardDrive className="size-4" />}
            />
            <MetricCard
              title="API requests"
              value={data.telemetry.totalRequests}
              description={`${data.telemetry.errorRate}% server error rate since process start`}
              icon={<Activity className="size-4" />}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Runtime</CardTitle>
                <CardDescription>
                  Version {data.health.version} · {data.health.environment}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Uptime: {formatUptime(data.health.uptimeSeconds)}</p>
                <p>Frontend: connected to the backend for this session</p>
                <p>Background jobs: not configured</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Monitoring limits</CardTitle>
                <CardDescription>
                  Telemetry is process-local and resets when this API process
                  restarts.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Retaining {data.telemetry.retainedEvents} of at most{" "}
                {data.telemetry.retentionLimit} sanitized request events.
                Persistent application logs are not configured.
              </CardContent>
            </Card>
          </div>
          {canViewApiErrors && (
            <Card>
              <CardHeader>
                <CardTitle>Recent failed API requests</CardTitle>
              </CardHeader>
              <CardContent>
                {apiErrors ? (
                  <DeveloperEventTable events={apiErrors} />
                ) : apiErrorsError ? (
                  <p role="alert" className="text-sm text-destructive">
                    Could not load recent API errors.
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {apiErrorsLoading || !apiErrorsError
                      ? "Loading recent request events…"
                      : "No recent request events."}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </QueryState>
  );
}
