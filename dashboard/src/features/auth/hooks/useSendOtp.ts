"use client";

import { useMutation } from "@tanstack/react-query";
import { sendOtp } from "../api/auth.api";
import type { SendOtpPayload } from "../types/auth.type";

export function useSendOtp() {
  return useMutation({
    mutationFn: (payload: SendOtpPayload) => sendOtp(payload),
  });
}
