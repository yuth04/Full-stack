"use client";

import * as React from "react";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./GoogleIcon";

interface GoogleLoginButtonProps {
  onSuccess: (credential: string) => void;
  onError?: () => void;
  text?: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export function GoogleLoginButton({
  onSuccess,
  onError,
  text = "Continue with Google",
  isLoading = false,
  disabled = false,
}: GoogleLoginButtonProps) {
  const isDisabled = isLoading || disabled;

  return (
    <div className="relative w-full">
      {/* Custom Styled Visual Button */}
      <Button
        type="button"
        variant="outline"
        disabled={isDisabled}
        className="h-11 w-full gap-2.5 rounded-xl border-gray-200 bg-white font-medium text-gray-900 shadow-xs transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700/80"
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
            <span>Connecting to Google...</span>
          </>
        ) : (
          <>
            <GoogleIcon className="size-[18px] shrink-0" />
            <span>{text}</span>
          </>
        )}
      </Button>

      {/* Invisible Google Sign-In Overlay (captures the real click & returns credential) */}
      {!isDisabled && (
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl opacity-[0.001]"
          aria-hidden="true"
        >
          <GoogleLogin
            onSuccess={(response: CredentialResponse) => {
              if (response.credential) {
                onSuccess(response.credential);
              } else {
                onError?.();
              }
            }}
            onError={onError}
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