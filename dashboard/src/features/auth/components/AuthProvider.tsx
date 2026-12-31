"use client";

import * as React from "react";
import type { User } from "../types/auth.type";
import { getCurrentUser, logout as logoutApi } from "../api/auth.api";
import { toast } from "@/components/ui/toast";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  updateUser: (patch: Partial<User>) => void;
  refreshUser: () => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

const COOKIE_MAX_AGE = 86400;

function isAuthRejection(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const err = error as {
    status?: number;
    statusCode?: number;
    response?: { status?: number };
    message?: string;
  };

  const status = err.status ?? err.statusCode ?? err.response?.status;
  if (status === 401 || status === 403) return true;

  const msg = (err.message ?? "").toLowerCase();
  return (
    msg.includes("401") ||
    msg.includes("403") ||
    msg.includes("unauthorized") ||
    msg.includes("invalid token") ||
    msg.includes("token expired") ||
    msg.includes("revoked") ||
    msg.includes("session invalid")
  );
}

function normalizeUser(payload: { user: User; permissions?: string[] }): User {
  return {
    ...payload.user,
    permissions: payload.permissions ?? payload.user.permissions ?? [],
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const clearSession = React.useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
    setUser(null);
  }, []);

  const persistSession = React.useCallback(
    (nextUser: User, tokenOverride?: string) => {
      const token = tokenOverride ?? localStorage.getItem("token");
      const roleName = nextUser.role?.name?.trim() || "unknown";

      if (token) {
        localStorage.setItem("token", token);
        document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
      }

      localStorage.setItem("user", JSON.stringify(nextUser));
      document.cookie = `role=${encodeURIComponent(roleName)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
      setUser(nextUser);
    },
    [],
  );

  const updateUser = React.useCallback((patch: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      localStorage.setItem("user", JSON.stringify(next));
      return next;
    });
  }, []);

  const refreshUser = React.useCallback(async () => {
    const response = await getCurrentUser();
    const data = response.data as { user: User; permissions?: string[] };
    const merged = normalizeUser(data);
    persistSession(merged);
    return merged;
  }, [persistSession]);

  React.useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const storedToken = localStorage.getItem("token");
      const storedUserRaw = localStorage.getItem("user");

      if (!storedToken) {
        if (active) {
          clearSession();
          setIsLoading(false);
        }
        return;
      }

      if (storedUserRaw && active) {
        try {
          const parsedUser = JSON.parse(storedUserRaw) as User;
          setUser(parsedUser);
          setIsLoading(false);
        } catch {
          // Ignore malformed cached user; /auth/me will hydrate it.
        }
      }

      try {
        const response = await getCurrentUser();
        if (active) {
          const data = response.data as {
            user: User;
            permissions?: string[];
          };
          const merged = normalizeUser(data);
          persistSession(merged, storedToken);
        }
      } catch (error) {
        if (!active) return;

        if (isAuthRejection(error)) {
          clearSession();
          toast.add({
            type: "error",
            description:
              error instanceof Error
                ? `Your session could not be restored: ${error.message}`
                : "Your session could not be restored.",
          });
        } else {
          toast.add({
            type: "error",
            description:
              error instanceof Error
                ? `Temporary connection issue: ${error.message}`
                : "Temporary connection issue while restoring session.",
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, [clearSession, persistSession]);

  const lastRefreshRef = React.useRef(0);

  React.useEffect(() => {
    if (!user || isLoading) return;

    const refreshOnFocus = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current < 30_000) return;
      lastRefreshRef.current = now;

      void refreshUser().catch((error: unknown) => {
        if (isAuthRejection(error)) {
          clearSession();
        }
        toast.add({
          type: "error",
          description:
            error instanceof Error
              ? `Unable to refresh your access: ${error.message}`
              : "Unable to refresh your access.",
        });
      });
    };

    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, [clearSession, isLoading, refreshUser, user]);

  const login = React.useCallback(
    (newUser: User, token: string) => {
      persistSession(newUser, token);
      setIsLoading(false);
    },
    [persistSession],
  );

  const logout = React.useCallback(async () => {
    let revocationError: unknown;

    try {
      if (localStorage.getItem("token")) {
        await logoutApi();
      }
    } catch (error) {
      revocationError = error;
    } finally {
      clearSession();
    }

    if (revocationError) {
      throw revocationError;
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, updateUser, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}