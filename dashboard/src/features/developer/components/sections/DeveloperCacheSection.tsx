"use client";

import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useClearDeveloperCache } from "../../hooks/useDeveloperTools";
import type { DeveloperCacheStatus } from "../../types/developer.type";
import { QueryState, StatusBadge } from "../DeveloperToolsUi";

interface DeveloperCacheSectionProps {
  data?: DeveloperCacheStatus;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  canClearCache: boolean;
}

export function DeveloperCacheSection({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  canClearCache,
}: DeveloperCacheSectionProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const clearCacheMutation = useClearDeveloperCache();

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} onRetry={onRetry}>
      {data && (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle>Application cache</CardTitle>
                <CardDescription>
                  Only known application namespaces can be cleared. Authentication token-revocation records are preserved.
                </CardDescription>
              </div>
              {canClearCache && (
                <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <AlertDialogTrigger
                    render={
                      <Button
                        variant="destructive"
                        disabled={!data.status.includes("connected")}
                      >
                        Clear application cache
                      </Button>
                    }
                  />
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear approved application caches?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes cached product, category, brand, variant, staff and laptop-specification data. It does not clear database records or token revocation data.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={clearCacheMutation.isPending}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        disabled={clearCacheMutation.isPending}
                        onClick={(event) => {
                          event.preventDefault();
                          clearCacheMutation.mutate(undefined, {
                            onSuccess: () => setDialogOpen(false),
                          });
                        }}
                      >
                        {clearCacheMutation.isPending ? "Clearing…" : "Clear caches"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <StatusBadge status={data.status} />
            <div className="flex flex-wrap gap-2">
              {data.managedNamespaces.map((namespace) => (
                <Badge key={namespace} variant="secondary">{namespace}</Badge>
              ))}
            </div>
            {clearCacheMutation.isSuccess && (
              <p className="text-sm text-muted-foreground">
                Cleared {clearCacheMutation.data.data.deletedKeys} cache keys.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </QueryState>
  );
}
