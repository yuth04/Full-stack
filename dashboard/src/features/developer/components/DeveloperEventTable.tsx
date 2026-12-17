import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DeveloperEvent } from "../types/developer.type";
import { StatusBadge } from "./DeveloperToolsUi";

export function DeveloperEventTable({ events }: { events: DeveloperEvent[] }) {
  if (!events.length) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No matching activity events are currently retained.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Details</TableHead>
            <TableHead className="text-right">Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="whitespace-nowrap">
                {new Date(event.timestamp).toLocaleString()}
              </TableCell>
              <TableCell className="capitalize">{event.severity}</TableCell>
              <TableCell className="max-w-[22rem] truncate font-mono text-xs">
                {event.method} {event.route}
              </TableCell>
              <TableCell><StatusBadge status={String(event.statusCode)} /></TableCell>
              <TableCell>{event.message}</TableCell>
              <TableCell className="text-right">{event.durationMs} ms</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
