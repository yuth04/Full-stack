import { api } from "@/api/client";
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { User } from "../types/user.type";

interface RawUsersResponse {
  success: boolean;
  message?: string;
  data: {
    items: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export const fetchUsers = async (
  page: number,
  limit: number,
): Promise<PaginatedResponse<User>> => {
  const res = await api.get<never, RawUsersResponse>("/dashboard/users", {
    params: { page, limit },
  });

  const { items, pagination } = res.data;

  return {
    success: true,
    message: res.message,
    data: items,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      last_page: pagination.totalPages,
      totalPages: pagination.totalPages,
      current_page: pagination.page,
      per_page: pagination.limit,
      has_previous_page: pagination.page > 1,
      has_next_page: pagination.page < pagination.totalPages,
    },
  };
};

export const assignUserRole = (userId: number, roleId: number) =>
  api.put<never, ApiSuccess<User>>(`/dashboard/users/${userId}/role`, {
    roleId,
  });