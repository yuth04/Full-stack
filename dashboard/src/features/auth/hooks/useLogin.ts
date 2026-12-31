"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login as loginApi } from "../api/auth.api";
import { useAuth } from "../components/AuthProvider";
import { toast } from "@/components/ui/toast";
import type { User } from "../types/auth.type";

const normalizeRole = (role?: string | null) =>
  (role ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const ADMIN_ROLES = ["admin", "super-admin", "staff","manager","developer","cashier"];

export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: loginApi,

    onSuccess: (res) => {
      const { user, token, permissions } = res.data;

      const userWithPermissions: User = {
        ...user,
        permissions: permissions ?? user.permissions ?? [],
      };

      const role = normalizeRole(userWithPermissions.role?.name);

      // Block customers from the admin login page.
      if (role === "customer") {
        toast.add({
          type: "error",
          description:
            "Access denied. Customer accounts cannot access the admin portal.",
        });
        return;
      }

      // Reject unknown or unauthorized roles.
      if (!ADMIN_ROLES.includes(role)) {
        toast.add({
          type: "error",
          description:
            "Your account is not authorized to access the admin portal.",
        });
        return;
      }

      // Only authorized admin roles can establish a frontend session.
      login(userWithPermissions, token);

      toast.add({
        type: "success",
        description: "Welcome back! You have successfully logged in!",
      });

      router.replace("/dashboard");
    },

    onError: (error) => {
      toast.add({
        type: "error",
        description: error.message || "Failed to log in.",
      });
    },
  });
}
