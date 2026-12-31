import { Activity, Database, HardDrive, Server } from "lucide-react";

import type { DeveloperHealth } from "../../types/developer.type";
import { formatUptime, MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperHealthSectionProps {
  data?: DeveloperHealth;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function DeveloperHealthSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
}: DeveloperHealthSectionProps) {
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
            title="Backend API"
            value={data.backend}
            icon={<Server className="size-4" />}
          />
          <MetricCard
            title="PostgreSQL"
            value={data.database.status}
            description={`Dialect: ${data.database.dialect}`}
            icon={<Database className="size-4" />}
          />
          <MetricCard
            title="Redis"
            value={data.redis.status}
            icon={<HardDrive className="size-4" />}
          />
          <MetricCard
            title="Uptime"
            value={formatUptime(data.uptimeSeconds)}
            description={`Checked ${new Date(data.checkedAt).toLocaleTimeString()}`}
            icon={<Activity className="size-4" />}
          />
        </div>
      )}
    </QueryState>
  );
}
