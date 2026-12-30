"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login as loginApi } from "../api/auth.api";
import { useAuth } from "../components/AuthProvider";
import { toast } from "@/components/ui/toast";
import type { User } from "../types/auth.type";

export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (res) => {
      const { user, token, permissions } = res.data;

      // Merge permissions from data.permissions into user.permissions
      const userWithPermissions: User = {
        ...user,
        permissions: permissions ?? user.permissions ?? [],
      };

      const role = user.role?.name?.toLowerCase();

      login(userWithPermissions, token);

      if (role !== "customer") {
        toast.add({
          type: "success",
          description: "Welcome back! You have successfully logged in!",
        });
        router.replace("/dashboard");
        return;
      }

      toast.add({
        type: "success",
        description: "Welcome back!",
      });
      router.replace("/");
    },
    onError: (error) => {
      toast.add({
        type: "error",
        description: error.message || "Failed to log in.",
      });
    },
  });
}
