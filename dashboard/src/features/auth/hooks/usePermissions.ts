"use client";

import * as React from "react";
import { useAuth } from "../components/AuthProvider";

export function usePermissions() {
  const { user } = useAuth();
  const permissions = React.useMemo(
    () => new Set(user?.permissions ?? []),
    [user?.permissions],
  );

  const can = React.useCallback(
    (permission: string) => permissions.has(permission),
    [permissions],
  );
  const canAny = React.useCallback(
    (...required: string[]) => required.some((permission) => permissions.has(permission)),
    [permissions],
  );

  return { permissions, can, canAny };
}
