import { api } from "@/api/client";
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { StaffUser } from "../types/staff.type";

export const fetchStaff = (page: number, limit: number) =>
  api.get<never, PaginatedResponse<StaffUser>>("/dashboard/staff", {
    params: { page, limit },
  });

export const assignStaffRole = (userId: number, roleId: number) =>
  api.put<never, ApiSuccess<StaffUser>>(
    `/dashboard/staff/${userId}/role`,
    { roleId },
  );
