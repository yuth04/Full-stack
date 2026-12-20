"use client";

import * as React from "react";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./GoogleIcon";

interface GoogleLoginButtonProps {
  onSuccess: (credential: string) => void;
  onError?: () => void;
  text?: string;
  isLoading?: boolean;
  isSuccess?: boolean;
  disabled?: boolean;
}

export function GoogleLoginButton({
  onSuccess,
  onError,
  text = "Continue with Google",
  isLoading = false,
  isSuccess = false,
  disabled = false,
}: GoogleLoginButtonProps) {
  const [showSuccess, setShowSuccess] = React.useState(false);
  const successTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = null;
    }

    if (isLoading) {
      setShowSuccess(false);
      return;
    }

    if (isSuccess) {
      setShowSuccess(true);
      successTimeoutRef.current = setTimeout(() => {
        setShowSuccess(false);
      }, 1500);
    } else {
      setShowSuccess(false);
    }
  }, [isLoading, isSuccess]);

  React.useEffect(() => {
    return () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    };
  }, []);

  const isDisabled = isLoading || disabled || showSuccess;

  const handleCredential = (response: CredentialResponse) => {
    if (!response.credential) {
      setShowSuccess(false);
      onError?.();
      return;
    }

    onSuccess(response.credential);
  };

  const handleError = () => {
    setShowSuccess(false);
    onError?.();
  };

  return (
    <div className="relative w-full">
      <Button
        type="button"
        variant="outline"
        disabled={isDisabled}
        className={
          showSuccess
            ? "h-11 w-full gap-2.5 rounded-xl border-emerald-200 bg-emerald-50 font-medium text-emerald-700 shadow-xs transition-colors dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
            : "h-11 w-full gap-2.5 rounded-xl border-gray-200 bg-white font-medium text-gray-900 shadow-xs transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700/80"
        }
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
            <span>Connecting to Google...</span>
          </>
        ) : showSuccess ? (
          <>
            <Check className="size-4" />
            <span>Signed in!</span>
          </>
        ) : (
          <>
            <GoogleIcon className="size-[18px] shrink-0" />
            <span>{text}</span>
          </>
        )}
      </Button>

      {/* Invisible Google Sign-In Overlay */}
      {!isDisabled && (
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl opacity-[0.001]"
          aria-hidden="true"
        >
          <GoogleLogin
            onSuccess={handleCredential}
            onError={handleError}
            size="large"
            shape="rectangular"
            text="continue_with"
            width="400"
          />
        </div>
      )}
    </div>
  );
}
