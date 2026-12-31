import { Activity, Database, Settings2 } from "lucide-react";

import type {
  DeveloperDatabaseHealth,
  DeveloperDatabaseMonitor,
} from "../../types/developer.type";
import { MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperDatabaseSectionProps {
  data?: DeveloperDatabaseMonitor;
  health?: DeveloperDatabaseHealth;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function DeveloperDatabaseSection({
  data,
  health,
  isLoading,
  isError,
  error,
  onRetry,
}: DeveloperDatabaseSectionProps) {
  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
    >
      {data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Connection"
            value={data.status}
            description={`Dialect: ${data.dialect}`}
            icon={<Database className="size-4" />}
          />
          {health && (
            <MetricCard
              title="Safe health probe"
              value={health.status}
              description={
                health.responseTimeMs === null
                  ? "Response time unavailable"
                  : `${health.responseTimeMs} ms`
              }
              icon={<Activity className="size-4" />}
            />
          )}
          <MetricCard
            title="Migration tracking"
            value={data.migrationTracking}
            description="Migration status is not exposed by the current application."
            icon={<Settings2 className="size-4" />}
          />
        </div>
      )}
    </QueryState>
  );
}
