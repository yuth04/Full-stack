import { useQuery } from "@tanstack/react-query";
import {
  fetchPermissions,
  fetchRole,
  fetchRoles,
} from "../api/role.api";
import { roleKeys } from "../lib/query-keys";

export function useRoles(search = "", enabled = true) {
  return useQuery({
    queryKey: roleKeys.list(search),
    queryFn: () => fetchRoles(search),
    enabled,
    staleTime: 30_000,
  });
}

export function useRole(id: number | undefined) {
  return useQuery({
    queryKey: roleKeys.detail(id ?? 0),
    queryFn: () => fetchRole(id!),
    enabled: typeof id === "number" && id > 0,
    staleTime: 30_000,
  });
}

export function usePermissionsList(enabled = true) {
  return useQuery({
    queryKey: roleKeys.permissions(),
    queryFn: fetchPermissions,
    enabled,
    staleTime: 0,
  });
}
