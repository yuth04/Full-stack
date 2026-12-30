"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Boxes, Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useSendOtp } from "../hooks/useSendOtp";

const ForgotPassword = () => {
  const router = useRouter();
  const sendOtpMutation = useSendOtp();

  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  const isSending = sendOtpMutation.isPending;

  const errorMessage =
    validationError ||
    (sendOtpMutation.isError && (sendOtpMutation.error as Error)?.message) ||
    "";

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    try {
      await sendOtpMutation.mutateAsync({ email: email.trim() });
      router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
    } catch {
      // Error handled by the mutation.
    }
  };

  return (
    <>
      <div>
        {/* Mobile branding */}
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Boxes className="h-7 w-7" />
          </div>
          <span className="text-2xl font-bold">VENDO ADMIN</span>
        </div>

        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
          Password Recovery
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">
          Forgot your password?
        </h2>
        <p className="mt-2 text-muted-foreground">
          Enter your email and we&apos;ll send you a one-time password.
        </p>
      </div>

      <form onSubmit={handleSendOtp} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vendo.com"
              autoComplete="email"
              disabled={isSending}
              className="pl-10"
              required
            />
          </div>
        </div>

        {errorMessage && (
          <p className="text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          className="h-11 w-full bg-blue-600 hover:bg-blue-700"
          disabled={isSending}
        >
          {isSending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              Send OTP
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => router.push("/login")}
          disabled={isSending}
        >
          Back to sign in
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs font-medium text-muted-foreground">
            SECURE RECOVERY
          </span>
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;
