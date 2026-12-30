"use client"

import { useMutation } from "@tanstack/react-query"
import { VerifyOtpPayload } from "../types/auth.type"
import { verifyOtp } from "../api/auth.api"

export function useVerifyOtp(){
    return useMutation({
        mutationFn: (payload: VerifyOtpPayload) => verifyOtp(payload),
    });
}