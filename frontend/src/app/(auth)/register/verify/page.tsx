"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { OtpVerificationForm } from "@/features/auth/components/OptForm";
import { useVerifyRegisterOtp } from "@/features/auth/hooks/useRegister";
import { toast } from "@/components/ui/toast";
import { authKeys } from "@/features/auth/lib/auth.key";

export default function OtpVerificationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const email = searchParams.get("email") ?? "";
  const verifyOtpMutation = useVerifyRegisterOtp();

  const handleVerifyOtp = (otp: string) => {
    if (!email) {
      toast.add({
        title: "Verification failed",
        description:
          "We couldn't find your email address. Please go back and register again.",
        type: "error",
      });
      return;
    }

    verifyOtpMutation.mutate(
      { email, otp },
      {
        onSuccess: (response) => {
          const { token, user } = response.data;

          if (token) {
            localStorage.setItem("token", token);
          }

          queryClient.setQueryData(authKeys.me(), user);
          queryClient.invalidateQueries({ queryKey: ["orders"] });
          queryClient.invalidateQueries({ queryKey: ["wishlist"] });
          window.dispatchEvent(new Event("auth-change"));

          toast.add({
            title: "Account created",
            description: "Welcome! Your email has been verified.",
            type: "success",
          });

          router.replace("/");
          router.refresh();
        },
        onError: (error: unknown) => {
          const message =
            typeof error === "object" &&
            error !== null &&
            "response" in error
              ? (error as { response?: { data?: { message?: string } } })
                  .response?.data?.message
              : undefined;

          toast.add({
            title: "Verification failed",
            description: message ?? "Invalid or expired verification code.",
            type: "error",
          });
        },
      },
    );
  };

  const handleResendOtp = () => {
    // Connect this to your dedicated resend OTP mutation
    // once its backend API is available.
    toast.add({
      title: "Code sent",
      description: "A new verification code has been sent to your email.",
      type: "success",
    });
  };

  return (
    <OtpVerificationForm
      email={email}
      onVerify={handleVerifyOtp}
      onResend={handleResendOtp}
      onBack={() => router.push("/register")}
      isVerifying={verifyOtpMutation.isPending}
      isResending={false}
    />
  );
}