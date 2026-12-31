"use client";

import { useMutation } from "@tanstack/react-query";
import { login as loginApi } from "../api/auth.api";
import { useAuth } from "../components/AuthProvider";
import { toast } from "@/components/ui/toast";
import type { User } from "../types/auth.type";

const normalizeRole = (role?: string | null) =>
  (role ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const ADMIN_ROLES = [
  "admin",
  "superadmin",
  "staff",
  "manager",
  "developer",
  "cashier",
];

export function useLogin() {
  const { login } = useAuth();

  return useMutation({
    mutationFn: loginApi,

    onSuccess: (res) => {
      const { user, token, permissions } = res.data;

      const userWithPermissions: User = {
        ...user,
        permissions: permissions ?? user.permissions ?? [],
      };

      const role = normalizeRole(userWithPermissions.role?.name);

      if (role === "customer") {
        toast.add({
          type: "error",
          description:
            "Access denied. Customer accounts cannot access the admin portal.",
        });
        throw new Error("customer_role_blocked");
      }

      if (!ADMIN_ROLES.includes(role)) {
        toast.add({
          type: "error",
          description:
            "Your account is not authorized to access the admin portal.",
        });
        throw new Error("unauthorized_role");
      }

      login(userWithPermissions, token);

      toast.add({
        type: "success",
        description: "Welcome back! You have successfully logged in!",
      });
    },

    onError: (error) => {
      toast.add({
        type: "error",
        description: error.message || "Failed to log in.",
      });
    },
  });
}
