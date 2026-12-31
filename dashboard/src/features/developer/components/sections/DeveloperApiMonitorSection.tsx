import { Activity, CircleAlert, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  DeveloperEvent,
  DeveloperEventPage,
} from "../../types/developer.type";
import {
  DeveloperEventFilters,
  type DeveloperEventFiltersProps,
} from "../DeveloperEventFilters";
import { DeveloperEventTable } from "../DeveloperEventTable";
import { DeveloperPaginationControls } from "../DeveloperPaginationControls";
import { MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperApiMonitorSectionProps {
  data?: DeveloperEventPage;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  filters: DeveloperEventFiltersProps;
  onPageChange: (page: number) => void;
  canViewApiErrors: boolean;
  apiErrors?: DeveloperEvent[];
  apiErrorsLoading: boolean;
  apiErrorsError: boolean;
}

export function DeveloperApiMonitorSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  filters,
  onPageChange,
  canViewApiErrors,
  apiErrors,
  apiErrorsLoading,
  apiErrorsError,
}: DeveloperApiMonitorSectionProps) {
  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
    >
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <MetricCard
              title="Requests since process start"
              value={data.summary?.totalRequests ?? 0}
              icon={<Activity className="size-4" />}
            />
            <MetricCard
              title="Failed requests"
              value={data.summary?.failedRequests ?? 0}
              icon={<CircleAlert className="size-4" />}
            />
            <MetricCard
              title="5xx error rate"
              value={`${data.summary?.errorRate ?? 0}%`}
              icon={<XCircle className="size-4" />}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Observed routes</CardTitle>
              <CardDescription>
                Routes are learned from requests handled by this process; this
                is not a full API specification.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.observedRoutes?.length ? (
                <div className="flex flex-wrap gap-2">
                  {data.observedRoutes.map((route) => (
                    <Badge
                      key={`${route.method}:${route.route}`}
                      variant="secondary"
                    >
                      {route.method} {route.route}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No API routes observed yet.
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent API activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <DeveloperEventFilters {...filters} />
              <DeveloperEventTable events={data.items} />
              <DeveloperPaginationControls
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onPageChange={onPageChange}
              />
            </CardContent>
          </Card>
          {canViewApiErrors && (
            <Card>
              <CardHeader>
                <CardTitle>Failed API requests</CardTitle>
              </CardHeader>
              <CardContent>
                {apiErrors ? (
                  <DeveloperEventTable events={apiErrors} />
                ) : apiErrorsError ? (
                  <p role="alert" className="text-sm text-destructive">
                    Failed requests could not be loaded.
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {apiErrorsLoading
                      ? "Loading failed requests…"
                      : "No failed requests."}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </QueryState>
  );
}
