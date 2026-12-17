"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  RefreshCw,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

interface OtpVerificationFormProps {
  email: string;
  onVerify: (otp: string) => void;
  onResend: () => void;
  onBack: () => void;
  isVerifying?: boolean;
  isResending?: boolean;
}

export function OtpVerificationForm({
  email,
  onVerify,
  onResend,
  onBack,
  isVerifying = false,
  isResending = false,
}: OtpVerificationFormProps) {
  const [otp, setOtp] = React.useState("");
  const [countdown, setCountdown] = React.useState(60);

  // Resend countdown
  React.useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (otp.length !== 6 || isVerifying) return;

    onVerify(otp);
  };

  const handleResend = () => {
    if (countdown > 0 || isResending) return;

    onResend();
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 px-4 py-10 dark:bg-gray-950 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-[560px]"
      >
        {/* Back Button */}
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          className="mb-6 -ml-3 gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to registration
        </Button>

        {/* Main Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="p-8 sm:p-10">
            {/* Header */}
            <div className="mb-9">
              <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
                <ShieldCheck className="size-8 text-gray-900 dark:text-white" />
              </div>

              <div className="mb-3 flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email verification
                </span>

                <span className="size-1 rounded-full bg-gray-400" />

                <span className="text-xs text-muted-foreground">
                  Step 2 of 2
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-gray-950 dark:text-white">
                Verify your email
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
                We&apos;ve sent a 6-digit verification code to your email. Enter
                the code below to complete your registration.
              </p>
            </div>

            {/* Email Information */}
            <div className="mb-9 flex items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                <Mail className="size-5 text-gray-600 dark:text-gray-300" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                  Verification code sent to
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                  {email}
                </p>
              </div>

              <CheckCircle2 className="size-5 shrink-0 text-green-600" />
            </div>

            {/* OTP Form */}
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Verification code
                  </label>

                  <span className="text-xs text-muted-foreground">
                    6 digits
                  </span>
                </div>

                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={setOtp}
                  disabled={isVerifying}
                  autoFocus
                  containerClassName="w-full justify-center gap-2 sm:gap-4"
                >
                  <InputOTPGroup className="w-full justify-center gap-2 sm:gap-4">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="size-11 rounded-xl border border-gray-200 bg-gray-50 text-lg font-bold text-gray-950 shadow-none transition-all data-[active=true]:border-gray-900 data-[active=true]:ring-2 data-[active=true]:ring-gray-900/10 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:data-[active=true]:border-white dark:data-[active=true]:ring-white/10 sm:size-14 sm:text-xl"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>

                <p className="mt-4 text-center text-xs text-muted-foreground">
                  Enter the verification code from your inbox.
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={otp.length !== 6 || isVerifying}
                className="h-13 w-full rounded-xl bg-gray-950 text-sm font-semibold text-white shadow-sm transition-all hover:bg-gray-800 disabled:opacity-50 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="mr-2 size-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify & Create Account
                    <ArrowRight className="ml-2 size-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Resend Section */}
            <div className="mt-9 border-t border-gray-100 pt-7 text-center dark:border-gray-800">
              <p className="text-sm text-muted-foreground">
                Didn&apos;t receive the code?
              </p>

              <Button
                type="button"
                variant="ghost"
                onClick={handleResend}
                disabled={countdown > 0 || isResending}
                className="mt-2 h-auto gap-2 px-2 py-2 text-sm font-semibold text-gray-900 hover:bg-transparent hover:text-gray-600 disabled:opacity-50 dark:text-white"
              >
                <RefreshCw
                  className={`size-4 ${isResending ? "animate-spin" : ""}`}
                />

                {isResending
                  ? "Sending code..."
                  : countdown > 0
                    ? `Resend code in ${countdown}s`
                    : "Resend verification code"}
              </Button>
            </div>
          </div>

          {/* Security Footer */}
          <div className="border-t border-gray-100 bg-gray-50/80 px-8 py-5 dark:border-gray-800 dark:bg-gray-950/70 sm:px-10">
            <div className="flex items-start gap-3">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <p className="text-xs leading-5 text-muted-foreground">
                Your security matters. Never share your verification code with
                anyone. Our team will never ask for it.
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <p className="mt-7 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} VENDO. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}
