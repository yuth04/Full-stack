import type { Role } from "@/features/auth/types/auth.type";

export interface StaffUser {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  isActive: boolean;
  role: Role | null;
}
