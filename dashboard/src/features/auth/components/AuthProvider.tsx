"use client";

import * as React from "react";
import type { User } from "../types/auth.type";
import { getCurrentUser, logout as logoutApi } from "../api/auth.api";
import { toast } from "@/components/ui/toast";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  refreshUser: () => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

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

  const updateSessionUser = React.useCallback((nextUser: User) => {
    localStorage.setItem("user", JSON.stringify(nextUser));
    const token = localStorage.getItem("token");
    const roleName = nextUser.role?.name || "customer";
    if (token) {
      document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    }
    document.cookie = `role=${encodeURIComponent(roleName)}; path=/; max-age=86400; SameSite=Lax`;
    setUser(nextUser);
  }, []);

  const refreshUser = React.useCallback(async () => {
    const response = await getCurrentUser();
    updateSessionUser(response.data.user);
    return response.data.user;
  }, [updateSessionUser]);

  React.useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (!localStorage.getItem("token")) {
        if (active) {
          clearSession();
          setIsLoading(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser();
        if (active) updateSessionUser(response.data.user);
      } catch (error) {
        if (active) {
          clearSession();
          toast.add({
            type: "error",
            description:
              error instanceof Error
                ? `Your session could not be restored: ${error.message}`
                : "Your session could not be restored.",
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
  }, [clearSession, updateSessionUser]);

  React.useEffect(() => {
    if (!user) return;

    const refreshOnFocus = () => {
      void refreshUser().catch((error: unknown) => {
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
  }, [refreshUser, user]);

  const login = (newUser: User, token: string) => {
    localStorage.setItem("token", token);
    const roleName = newUser.role?.name || "customer";
    document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    document.cookie = `role=${encodeURIComponent(roleName)}; path=/; max-age=86400; SameSite=Lax`;
    updateSessionUser(newUser);
  };

  const logout = async () => {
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
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
