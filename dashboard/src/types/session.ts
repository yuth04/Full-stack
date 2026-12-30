
export interface SessionEventItem {
  id: number;
  eventType: string;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface SessionItem {
  id: number;
  deviceName: string | null;
  deviceType: string | null;
  browser: string | null;
  operatingSystem: string | null;
  status: string;
  lastActiveAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  events?: SessionEventItem[];
}

export interface Session {
  id: number;
  ipAddress?: string;
  userAgent?: string;
  device?: string;
  lastActive?: string;
  createdAt?: string;
  revokedAt?: string | null;
}