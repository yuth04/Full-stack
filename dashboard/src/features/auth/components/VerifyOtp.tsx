"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Timer,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { useSendOtp } from "../hooks/useSendOtp";
import { useVerifyOtp } from "../hooks/useVerifyOtp";

const OTP_TTL_SECONDS = 60;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  return fallback;
};

const VerifyOtpForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const verifyOtpMutation = useVerifyOtp();
  const sendOtpMutation = useSendOtp();

  const [otp, setOtp] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [expiresAt, setExpiresAt] = useState(
    () => Date.now() + OTP_TTL_SECONDS * 1000,
  );
  const [secondsLeft, setSecondsLeft] = useState(OTP_TTL_SECONDS);

  const isVerifying = verifyOtpMutation.isPending;
  const isResending = sendOtpMutation.isPending;
  const loading = isVerifying || isResending;

  const isExpired = secondsLeft <= 0;
  const showRed = isExpired || invalid;

  const mutationRef = useRef(verifyOtpMutation);
  mutationRef.current = verifyOtpMutation;

  const isExpiredRef = useRef(isExpired);
  isExpiredRef.current = isExpired;

  const lastSubmittedRef = useRef<string | null>(null);

  useEffect(() => {
    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      return remaining;
    };

    if (updateRemaining() <= 0) return;

    const id = setInterval(() => {
      if (updateRemaining() <= 0) {
        clearInterval(id);
      }
    }, 1000);

    return () => clearInterval(id);
  }, [expiresAt]);

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const submitCode = async (code: string) => {
    if (isExpiredRef.current) return;

    setInvalid(false);
    setErrorMessage("");
    try {
      const res = await mutationRef.current.mutateAsync({
        email,
        otp: code,
      });

      // Backend returns: { success, message, data: { resetToken, expiresIn } }
      // api client may unwrap `data` or return the full envelope — handle both.
      const token =
        (res as { data?: { resetToken?: string } })?.data?.resetToken ??
        (res as { resetToken?: string })?.resetToken ??
        (res as { token?: string })?.token;

      if (!token) {
        setInvalid(true);
        setErrorMessage("Invalid verification code. Please try again.");
        return;
      }

      router.push(
        `/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`,
      );
    } catch (err) {
      setInvalid(true);
      setErrorMessage(
        getErrorMessage(err, "Invalid verification code. Please try again."),
      );
    }
  };

  useEffect(() => {
    if (otp.length !== 6) {
      lastSubmittedRef.current = null;
      return;
    }
    if (isExpiredRef.current) return;
    if (lastSubmittedRef.current === otp) return;

    lastSubmittedRef.current = otp;
    submitCode(otp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6 || isVerifying || isExpired) return;
    if (lastSubmittedRef.current === otp) return;

    lastSubmittedRef.current = otp;
    await submitCode(otp);
  };

  const handleResend = async () => {
    setInvalid(false);
    setErrorMessage("");
    setOtp("");
    lastSubmittedRef.current = null;
    verifyOtpMutation.reset();

    try {
      await sendOtpMutation.mutateAsync({ email });
      setExpiresAt(Date.now() + OTP_TTL_SECONDS * 1000);
      setSecondsLeft(OTP_TTL_SECONDS);
    } catch (err) {
      setErrorMessage(
        getErrorMessage(err, "Failed to resend code. Please try again."),
      );
    }
  };

  // Flat red border only when invalid/expired — no ring, no shadow
  const slotClass = `h-12 w-11 rounded-lg text-lg font-semibold shadow-none !shadow-none focus-visible:!ring-0 focus-visible:!ring-offset-0 transition-colors ${
    showRed
      ? "!border !border-red-500 !text-red-600 dark:!border-red-500 dark:!text-red-400"
      : "border"
  }`;

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      {/* Mobile branding */}
      <div className="flex items-center justify-center gap-2.5 lg:hidden">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Boxes className="h-5 w-5" />
        </div>
        <span className="text-xl font-bold tracking-tight">VENDO ADMIN</span>
      </div>

      <Card className="border-border/60">
        <CardHeader className="space-y-3 pb-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary/5 text-primary ring-1 ring-primary/15">
            <MailCheck className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl font-semibold tracking-tight">
              Check your email
            </CardTitle>
            <CardDescription className="text-sm">
              Code sent to{" "}
              <span className="font-medium text-foreground">
                {email || "your email"}
              </span>
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pb-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-center">
              <InputOTP
                id="otp"
                maxLength={6}
                value={otp}
                onChange={(v) => {
                  const digits = v.replace(/\D/g, "").slice(0, 6);
                  if (invalid) setInvalid(false);
                  if (errorMessage) setErrorMessage("");
                  if (lastSubmittedRef.current !== digits) {
                    lastSubmittedRef.current = null;
                  }
                  setOtp(digits);
                }}
                disabled={loading || isExpired}
                inputMode="numeric"
                pattern="[0-9]*"
                aria-invalid={showRed}
              >
                <InputOTPGroup className="gap-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} className={slotClass} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {/* Error / countdown / expired state */}
            <div className="flex min-h-5 items-center justify-center text-center text-xs">
              {errorMessage ? (
                <span
                  role="alert"
                  className="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errorMessage}
                </span>
              ) : isExpired ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
                  <Timer className="h-3.5 w-3.5" />
                  Code expired
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Timer className="h-3.5 w-3.5" />
                  Expires in{" "}
                  <span className="font-semibold tabular-nums text-foreground">
                    {formattedTime}
                  </span>
                </span>
              )}
            </div>

            <Button
              type="submit"
              className="h-10 w-full bg-blue-600 hover:bg-blue-700"
              disabled={loading || otp.length !== 6 || isExpired}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify code
                  <ShieldCheck className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 border-t bg-muted/30 px-6 py-4">
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => router.push("/forgot-password")}
              disabled={loading}
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Change email
            </Button>

            <Button
              type="button"
              variant={isExpired ? "default" : "outline"}
              size="sm"
              className={isExpired ? "bg-blue-600 hover:bg-blue-700" : ""}
              onClick={handleResend}
              disabled={loading}
            >
              {isResending ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              )}
              {isResending ? "Sending..." : "Resend code"}
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            <ShieldCheck className="h-3 w-3" />
            Secure Verification
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VerifyOtpForm;
