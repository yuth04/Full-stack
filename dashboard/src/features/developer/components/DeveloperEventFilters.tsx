import { Input } from "@/components/ui/input";
import type { DeveloperSeverity } from "../types/developer.type";

export interface DeveloperEventFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  severity: DeveloperSeverity | "";
  onSeverityChange: (value: DeveloperSeverity | "") => void;
  from: string;
  onFromChange: (value: string) => void;
  to: string;
  onToChange: (value: string) => void;
  showSeverity?: boolean;
  showSearch?: boolean;
}

export function DeveloperEventFilters({
  search,
  onSearchChange,
  severity,
  onSeverityChange,
  from,
  onFromChange,
  to,
  onToChange,
  showSeverity = true,
  showSearch = true,
}: DeveloperEventFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {showSearch && (
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search method, route or status"
          aria-label="Search request events"
        />
      )}
      {showSeverity && (
        <select
          value={severity}
          onChange={(event) =>
            onSeverityChange(event.target.value as DeveloperSeverity | "")
          }
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
          aria-label="Filter by severity"
        >
          <option value="">All severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
          <option value="critical">Critical</option>
        </select>
      )}
      <Input
        type="date"
        value={from}
        onChange={(event) => onFromChange(event.target.value)}
        aria-label="Start date"
      />
      <Input
        type="date"
        value={to}
        onChange={(event) => onToChange(event.target.value)}
        aria-label="End date"
      />
    </div>
  );
}
