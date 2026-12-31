import { Activity, HardDrive, Server, Settings2 } from "lucide-react";

import type { DeveloperApplicationConfig } from "../../types/developer.type";
import { formatUptime, MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperConfigSectionProps {
  data?: DeveloperApplicationConfig;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function DeveloperConfigSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
}: DeveloperConfigSectionProps) {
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
            title="Environment"
            value={data.environment}
            icon={<Settings2 className="size-4" />}
          />
          <MetricCard
            title="Application version"
            value={data.version}
            icon={<Server className="size-4" />}
          />
          <MetricCard
            title="Node.js"
            value={data.nodeVersion}
            icon={<Server className="size-4" />}
          />
          <MetricCard
            title="Platform"
            value={data.platform}
            icon={<HardDrive className="size-4" />}
          />
          <MetricCard
            title="Uptime"
            value={formatUptime(data.uptimeSeconds)}
            icon={<Activity className="size-4" />}
          />
        </div>
      )}
    </QueryState>
  );
}
