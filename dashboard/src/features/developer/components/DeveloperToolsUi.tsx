import type { ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [days ? `${days}d` : null, `${hours}h`, `${minutes}m`]
    .filter(Boolean)
    .join(" ");
}

export function StatusBadge({ status }: { status: string }) {
  const numericStatus = Number(status);
  const healthy =
    ["running", "connected", "healthy", "available"].includes(
      status.toLowerCase(),
    ) ||
    (numericStatus >= 200 && numericStatus < 400);

  return (
    <Badge
      variant={
        healthy ? "default" : numericStatus >= 500 ? "destructive" : "secondary"
      }
    >
      {healthy ? (
        <CheckCircle2 className="mr-1 size-3.5" />
      ) : (
        <XCircle className="mr-1 size-3.5" />
      )}
      {status}
    </Badge>
  );
}

export function MetricCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle>{title}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function QueryState({
  isLoading,
  isError,
  error,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/50" />;
  }
  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-3 py-6">
          <p role="alert" className="text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Unable to load developer data."}
          </p>
          <Button variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }
  return <>{children}</>;
}
