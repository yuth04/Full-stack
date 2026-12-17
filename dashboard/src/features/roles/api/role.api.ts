import { api } from "@/api/client";
import type { ApiSuccess } from "@/types/api";
import type {
  ManagedRole,
  PermissionGroup,
  RoleInput,
  RoleUpdateInput,
} from "../types/role.type";

export const fetchRoles = (search = "") =>
  api.get<never, ApiSuccess<ManagedRole[]>>("/dashboard/roles", {
    params: search.trim() ? { search: search.trim() } : undefined,
  });

export const fetchRole = (id: number) =>
  api.get<never, ApiSuccess<ManagedRole>>(`/dashboard/roles/${id}`);

export const fetchPermissions = () =>
  api.get<never, ApiSuccess<PermissionGroup[]>>("/dashboard/permissions/grouped");

export const createRole = (data: RoleInput) =>
  api.post<never, ApiSuccess<ManagedRole>>("/dashboard/roles", data);

export const updateRole = (id: number, data: RoleUpdateInput) =>
  api.put<never, ApiSuccess<ManagedRole>>(`/dashboard/roles/${id}`, data);

export const updateRolePermissions = (id: number, permissionIds: number[]) =>
  api.put<never, ApiSuccess<ManagedRole>>(
    `/dashboard/roles/${id}/permissions`,
    { permissionIds },
  );

export const deleteRole = (id: number) =>
  api.delete<never, ApiSuccess<null>>(`/dashboard/roles/${id}`);
