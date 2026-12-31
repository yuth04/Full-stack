import { CheckCircle2, CircleAlert } from "lucide-react";

import type { DeveloperIntegrations } from "../../types/developer.type";
import { MetricCard, QueryState } from "../DeveloperToolsUi";

interface DeveloperIntegrationsSectionProps {
  data?: DeveloperIntegrations;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function DeveloperIntegrationsSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
}: DeveloperIntegrationsSectionProps) {
  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
    >
      {data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.integrations.map((integration) => (
            <MetricCard
              key={integration.name}
              title={integration.name}
              value={integration.configured ? "Configured" : "Not configured"}
              icon={
                integration.configured ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <CircleAlert className="size-4" />
                )
              }
            />
          ))}
        </div>
      )}
    </QueryState>
  );
}
