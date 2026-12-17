"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  Loader2,
} from "lucide-react";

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

      router.replace("/dashboard");
    } catch {
      // Error is handled by the mutation.
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Branding Section */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B1120] p-12 text-white">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <Boxes className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wider">VENDO</h1>
              <p className="text-xs tracking-[0.3em] text-blue-400">ADMIN</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-8">
          <div>
            <h2 className="text-5xl font-bold leading-tight">
              Manage your business{" "}
              <span className="text-blue-500">smarter.</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">
              Take control of your business with a powerful and intuitive
              management platform.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5 text-blue-400" />
                <span className="font-medium">Dashboard Preview</span>
              </div>
              <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                Live Overview
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Products", value: "1,240", icon: Package },
                { label: "Orders", value: "856", icon: ShoppingCart },
                { label: "Revenue", value: "$12,450", icon: TrendingUp },
                { label: "Growth", value: "+18.5%", icon: TrendingUp },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <item.icon className="mb-3 h-5 w-5 text-blue-400" />
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <p className="mt-1 text-xl font-bold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-500">
          © 2026 VENDO ADMIN. All rights reserved.
        </p>
      </div>

      {/* Right Login Section */}
      <div className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md space-y-8">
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
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Welcome back
            </h2>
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
                <a
                  href="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Forgot password?
                </a>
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

            {/* {(validationError || loginMutation.isError) && (
              <p className="text-sm text-destructive" role="alert">
                {validationError ||
                  "Login failed. Please check your credentials and try again."}
              </p>
            )} */}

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
        </div>
      </div>
    </div>
  );
}
