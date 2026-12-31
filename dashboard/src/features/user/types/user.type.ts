import type { Pagination } from "@/types/api";
import type { Role } from "@/features/auth/types/auth.type";

export interface User {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  roleId?: number;
  phone?: string | null;
  avatar?: string | null;
  avatarPublicId?: string | null;
  isActive: boolean;
  googleId?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  role: Role | null;
}

export interface UsersNestedPayload {
  items: User[];
  pagination: Pagination;
}

export type UsersResponse = {
  success: boolean;
  message?: string;
  data: UsersNestedPayload;
};