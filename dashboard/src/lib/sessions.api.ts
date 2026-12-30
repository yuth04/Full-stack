import { api } from "@/api/client";
import type { ApiSuccess } from "@/types/api";
import type { SessionItem } from "@/types/session";

export const fetchSessions = () =>
  api.get<never, ApiSuccess<SessionItem[]>>("/sessions");

export const revokeSessionApi = (sessionId: number) =>
  api.post<never, ApiSuccess<null>>(`/sessions/${sessionId}/revoke`);
