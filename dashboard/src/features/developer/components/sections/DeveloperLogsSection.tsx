import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeveloperEventPage } from "../../types/developer.type";
import { DeveloperEventFilters, type DeveloperEventFiltersProps } from "../DeveloperEventFilters";
import { DeveloperEventTable } from "../DeveloperEventTable";
import { DeveloperPaginationControls } from "../DeveloperPaginationControls";
import { QueryState } from "../DeveloperToolsUi";

interface DeveloperLogsSectionProps {
  data?: DeveloperEventPage;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  filters: DeveloperEventFiltersProps;
  onPageChange: (page: number) => void;
}

export function DeveloperLogsSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  filters,
  onPageChange,
}: DeveloperLogsSectionProps) {
  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} onRetry={onRetry}>
      <Card>
        <CardHeader>
          <CardTitle>Sanitized activity events</CardTitle>
          <CardDescription>
            Request/response bodies, authorization headers, and query values are not recorded.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <DeveloperEventFilters {...filters} showSearch={filters.showSearch} />
          {data && (
            <>
              <DeveloperEventTable events={data.items} />
              <DeveloperPaginationControls
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onPageChange={onPageChange}
              />
            </>
          )}
        </CardContent>
      </Card>
    </QueryState>
  );
}
