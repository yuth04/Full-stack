"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchSessions, revokeSessionApi } from "@/lib/sessions.api";
import { toast } from "@/components/ui/toast";
import type { SessionItem } from "@/types/session";

export const SESSIONS_QUERY_KEY = ["sessions"] as const;

export function useSessions() {
  return useQuery<SessionItem[]>({
    queryKey: SESSIONS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchSessions();
      return res.data ?? [];
    },
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: number) => revokeSessionApi(sessionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
      toast.add({
        type: "success",
        description: "Session revoked.",
      });
    },
    onError: (error: Error) => {
      toast.add({
        type: "error",
        description: error.message || "Failed to revoke session.",
      });
    },
  });
}