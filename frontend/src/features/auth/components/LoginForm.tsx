"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useLogin } from "@/features/auth/hooks/useLogin";
import { toast } from "@/components/ui/toast";
import { GoogleLoginButton } from "./google-login-button";
import { useGoogleAuth } from "../hooks/useGoogleAuth";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const cardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: EASE_60FPS,
      staggerChildren: 0.05,
      delayChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EASE_60FPS },
  } as const,
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // const returnTo = searchParams.get("returnTo") ?? "/user";

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const googleMutation = useGoogleAuth();
  const loginMutation = useLogin();

  const isBusy = loginMutation.isPending || googleMutation.isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    loginMutation.mutate(
      { email, password, rememberMe },
      {
        onSuccess: () => {
          toast.add({
            title: "Login success",
            description: "Welcome back!",
            type: "success",
          });
          setEmail("");
          setPassword("");
          setRememberMe(false);

          router.replace("/");
          router.refresh();
        },
      },
    );
  }

  const errorMessage =
    loginMutation.error?.response?.data?.message ??
    loginMutation.error?.message ??
    "Invalid email or password";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
      <div className="w-full max-w-md">
        {/* Login Card */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm will-change-transform sm:p-9 dark:border-gray-800 dark:bg-gray-900"
        >
          <motion.div variants={itemVariants} className="mb-8 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Sign in to your account to continue shopping.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="email" className="dark:text-gray-200">
                Email address
              </Label>

              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />

                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-10 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                  autoComplete="email"
                />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="dark:text-gray-200">
                  Password
                </Label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-gray-500 transition hover:text-black dark:text-gray-400 dark:hover:text-white"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-10 pr-11 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                  autoComplete="current-password"
                />

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  transition={{ duration: 0.12, ease: EASE_60FPS }}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-900 dark:text-gray-500 dark:hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={showPassword ? "off" : "on"}
                      initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.8, rotate: 15 }}
                      transition={{ duration: 0.14, ease: EASE_60FPS }}
                      className="flex items-center justify-center"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </div>
            </motion.div>

            {/* Remember Me */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-2"
            >
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
                className="dark:border-gray-600"
              />

              <Label
                htmlFor="remember"
                className="cursor-pointer text-sm font-normal text-gray-600 dark:text-gray-400"
              >
                Remember me
              </Label>
            </motion.div>

            {/* Error */}
            <AnimatePresence initial={false}>
              {loginMutation.isError && (
                <motion.div
                  key="login-error"
                  role="alert"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EASE_60FPS }}
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <p>{errorMessage}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <motion.div
              variants={itemVariants}
              whileHover={!isBusy ? { scale: 1.01 } : undefined}
              whileTap={!isBusy ? { scale: 0.98 } : undefined}
              transition={{ duration: 0.14, ease: EASE_60FPS }}
              className="will-change-transform"
            >
              <Button
                type="submit"
                disabled={isBusy}
                className="group h-11 w-full disabled:opacity-60"
              >
                {loginMutation.isPending ? (
                  <>
                    Signing in...
                    <Loader2 className="ml-2 size-4 animate-spin" />
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="ml-2 size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </>
                )}
              </Button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div
            variants={itemVariants}
            className="my-4 flex items-center gap-4"
          >
            <Separator className="flex-1 dark:bg-gray-800" />
            <span className="text-xs text-gray-400 dark:text-gray-500">OR</span>
            <Separator className="flex-1 dark:bg-gray-800" />
          </motion.div>

          {/* Google Login */}
          <motion.div
            variants={itemVariants}
            whileHover={!isBusy ? { scale: 1.01 } : undefined}
            whileTap={!isBusy ? { scale: 0.98 } : undefined}
            transition={{ duration: 0.14, ease: EASE_60FPS }}
            className="mb-4 will-change-transform"
          >
            <GoogleLoginButton
              onSuccess={(credential) => {
                googleMutation.mutate(credential, {
                  onSuccess: () => {
                    toast.add({
                      title: "Login successful",
                      description: "Welcome back!",
                      type: "success",
                    });

                    router.replace('/');
                    router.refresh();
                  },
                  onError: (error: any) => {
                    toast.add({
                      title: "Google login failed",
                      description:
                        error?.response?.data?.message || "Please try again.",
                      type: "error",
                    });
                  },
                });
              }}
              onError={() => {
                toast.add({
                  title: "Google login failed",
                  description: "Please try again.",
                  type: "error",
                });
              }}
            />
          </motion.div>

          {/* Register */}
          <motion.p
            variants={itemVariants}
            className="text-center text-sm text-gray-500 dark:text-gray-400"
          >
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-black hover:underline dark:text-white"
            >
              Create account
            </Link>
          </motion.p>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.18, ease: EASE_60FPS }}
          className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500"
        >
          © 2026 VENDO. All rights reserved.
        </motion.p>
      </div>
    </main>
  );
}
