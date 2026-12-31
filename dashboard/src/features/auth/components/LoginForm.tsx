"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Boxes, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useLogin } from "../hooks/useLogin";

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const isPending = loginMutation.isPending;

  // Prefetch dashboard so the redirect after login is instant
  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError("");

    if (!email.trim() || !password) {
      setValidationError("Please enter email and password.");
      return;
    }

    try {
      await loginMutation.mutateAsync({
        email: email.trim(),
        password,
        rememberMe,
      });

      setEmail("");
      setPassword("");
      setRememberMe(false);
      setShowPassword(false);

      setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
        setTimeout(() => {
          if (window.location.pathname.startsWith("/login")) {
            window.location.replace("/dashboard");
          }
        }, 400);
      }, 0);
    } catch {
      // Error handled by useLogin's onError toast
    }
  };

  return (
    <>
      <div>
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Boxes className="h-7 w-7" />
          </div>
          <span className="text-2xl font-bold">VENDO ADMIN</span>
        </div>

        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
          Admin Portal
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">Welcome back</h2>
        <p className="mt-2 text-muted-foreground">
          Enter your credentials to access your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="admin@vendo.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isPending}
              className="pr-11"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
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

        <div className="flex items-center space-x-2">
          <Checkbox
            id="remember"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
            disabled={isPending}
          />
          <Label
            htmlFor="remember"
            className="text-sm font-normal cursor-pointer"
          >
            Remember me
          </Label>
        </div>

        {validationError && (
          <p className="text-sm text-destructive" role="alert">
            {validationError}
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
              Signing in...
            </>
          ) : (
            <>
              Sign in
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
            SECURE ACCESS
          </span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Authorized administrators only.
        <br />
        Contact your system administrator if you need assistance.
      </p>
    </>
  );
}
