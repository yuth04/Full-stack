"use client";

import { useMutation } from "@tanstack/react-query";
import { ResetPasswordPayload } from "../types/auth.type";
import { resetPassword } from "../api/auth.api";

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPassword(payload),
  });
}
