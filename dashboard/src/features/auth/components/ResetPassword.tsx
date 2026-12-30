"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Boxes, Check, Eye, EyeOff, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useResetPassword } from "../hooks/useResetPassword";

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  return fallback;
};

const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "";
  const resetToken = searchParams.get("token") || "";

  const resetPasswordMutation = useResetPassword();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [validationError, setValidationError] = useState("");

  const isPending = resetPasswordMutation.isPending;

  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  };
  const allValid = Object.values(checks).every(Boolean);

  const errorMessage =
    validationError ||
    (resetPasswordMutation.isError &&
      getErrorMessage(
        resetPasswordMutation.error,
        "Failed to reset password.",
      )) ||
    "";

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!resetToken) {
      setValidationError(
        "Missing or invalid reset token. Please verify your OTP again.",
      );
      return;
    }

    if (!allValid) {
      setValidationError("Password does not meet the requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        email,
        resetToken,
        newPassword: password,
        confirmPassword,
      });
      router.replace("/login");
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
          Set New Password
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">
          Create a new password
        </h2>
        <p className="mt-2 text-muted-foreground">
          Your identity has been verified. Choose a strong password to secure
          your account.
        </p>
      </div>

      <form onSubmit={handleReset} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              disabled={isPending}
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              disabled={isPending}
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <RequirementItem met={checks.length} label="At least 8 characters" />
          <RequirementItem met={checks.upper} label="One uppercase letter" />
          <RequirementItem met={checks.lower} label="One lowercase letter" />
          <RequirementItem met={checks.number} label="One number" />
        </div>

        {errorMessage && (
          <p className="text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          className="h-11 w-full bg-blue-600 hover:bg-blue-700"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resetting password...
            </>
          ) : (
            <>
              Reset password
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs font-medium text-muted-foreground">
            SECURE RESET
          </span>
        </div>
      </div>
    </>
  );
};

const RequirementItem = ({ met, label }: { met: boolean; label: string }) => (
  <div
    className={`flex items-center gap-2 text-sm ${
      met ? "text-green-600" : "text-muted-foreground"
    }`}
  >
    <Check className={`h-4 w-4 ${met ? "opacity-100" : "opacity-40"}`} />
    {label}
  </div>
);

export default ResetPasswordForm;
