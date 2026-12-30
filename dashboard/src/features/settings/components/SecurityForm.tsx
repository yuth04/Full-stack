"use client";

import { useState } from "react";
import {
  Loader2,
  Monitor,
  Shield,
  ShieldCheck,
  Smartphone,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/components/ui/toast";

type Session = {
  id: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current?: boolean;
};

const INITIAL_SESSIONS: Session[] = [
  {
    id: "s1",
    device: "Chrome on Windows",
    location: "Phnom Penh, Cambodia",
    ip: "203.0.113.42",
    lastActive: "Active now",
    current: true,
  },
  {
    id: "s2",
    device: "Safari on iPhone",
    location: "Phnom Penh, Cambodia",
    ip: "198.51.100.17",
    lastActive: "2 hours ago",
  },
  {
    id: "s3",
    device: "Edge on Windows",
    location: "Siem Reap, Cambodia",
    ip: "192.0.2.88",
    lastActive: "Yesterday",
  },
];

const LOGIN_HISTORY = [
  {
    date: "Dec 30, 2026 · 09:14",
    device: "Chrome on Windows",
    ip: "203.0.113.42",
    status: "Success",
  },
  {
    date: "Dec 29, 2026 · 18:02",
    device: "Safari on iPhone",
    ip: "198.51.100.17",
    status: "Success",
  },
  {
    date: "Dec 28, 2026 · 22:41",
    device: "Unknown browser",
    ip: "45.77.12.9",
    status: "Failed",
  },
  {
    date: "Dec 27, 2026 · 08:30",
    device: "Edge on Windows",
    ip: "192.0.2.88",
    status: "Success",
  },
];

export function SecuritySettingsForm() {
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const handleRevoke = async (id: string) => {
    setRevokingId(id);
    await new Promise((r) => setTimeout(r, 400));
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setRevokingId(null);
    toast.add({
      type: "success",
      description: "Session revoked.",
    });
  };

  const handleRevokeAll = async () => {
    setRevokingId("all");
    await new Promise((r) => setTimeout(r, 500));
    setSessions((prev) => prev.filter((s) => s.current));
    setRevokingId(null);
    toast.add({
      type: "success",
      description: "All other sessions have been signed out.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Two-factor authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-muted-foreground" />
            Two-factor authentication
          </CardTitle>
          <CardDescription>
            Add an extra layer of security when signing in.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Authenticator app
                  {twoFactor ? (
                    <Badge variant="secondary" className="ml-2">
                      Enabled
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="ml-2">
                      Disabled
                    </Badge>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  Use an authenticator app like Google Authenticator or Authy to
                  generate a 6-digit code.
                </p>
              </div>
            </div>
            <Switch
              checked={twoFactor}
              onCheckedChange={(v) => {
                setTwoFactor(v);
                toast.add({
                  type: "success",
                  description: v
                    ? "Two-factor authentication enabled."
                    : "Two-factor authentication disabled.",
                });
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Active sessions */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-muted-foreground" />
              Active sessions
            </CardTitle>
            <CardDescription>
              Devices where your account is currently signed in.
            </CardDescription>
          </div>
          {sessions.some((s) => !s.current) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRevokeAll}
              disabled={revokingId === "all"}
            >
              {revokingId === "all" ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="mr-1.5 h-3.5 w-3.5" />
              )}
              Sign out all other sessions
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-4 rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  {s.device.toLowerCase().includes("iphone") ? (
                    <Smartphone className="h-4 w-4" />
                  ) : (
                    <Monitor className="h-4 w-4" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">
                    {s.device}
                    {s.current && (
                      <Badge variant="secondary" className="ml-2">
                        This device
                      </Badge>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.location} · {s.ip} · {s.lastActive}
                  </p>
                </div>
              </div>

              {!s.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRevoke(s.id)}
                  disabled={revokingId === s.id || revokingId === "all"}
                >
                  {revokingId === s.id ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Revoke
                </Button>
              )}
            </div>
          ))}

          {sessions.length <= 1 && (
            <p className="py-2 text-center text-sm text-muted-foreground">
              No other active sessions.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Login history */}
      <Card>
        <CardHeader>
          <CardTitle>Recent login activity</CardTitle>
          <CardDescription>
            Recent sign-in attempts on your account.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-2">
          {LOGIN_HISTORY.map((row, i) => (
            <div key={i}>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{row.device}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.date} · {row.ip}
                  </p>
                </div>
                <Badge
                  variant={
                    row.status === "Success" ? "secondary" : "destructive"
                  }
                >
                  {row.status}
                </Badge>
              </div>
              {i < LOGIN_HISTORY.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
