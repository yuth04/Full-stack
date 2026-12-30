import { api } from "@/api/client";
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { User } from "../types/user.type";

export const fetchUsers = (page: number, limit: number) =>
  api.get<never, PaginatedResponse<User>>("/dashboard/users", {
    params: { page, limit },
  });

export const assignUserRole = (userId: number, roleId: number) =>
  api.put<never, ApiSuccess<User>>(`/dashboard/users/${userId}/role`, {
    roleId,
  });
