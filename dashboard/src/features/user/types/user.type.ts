import type { Role } from "@/features/auth/types/auth.type";

export interface User {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  isActive: boolean;
  role: Role | null;
}
