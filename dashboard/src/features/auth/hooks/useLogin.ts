"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login as loginApi } from "../api/auth.api";
import { useAuth } from "../components/AuthProvider";
import { toast } from "@/components/ui/toast";

export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (res) => {
      const { user, token } = res.data;
      const role = user.role?.name?.toLowerCase();

      login(user, token);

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
