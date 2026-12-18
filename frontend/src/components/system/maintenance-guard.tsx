"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RefreshCw, WifiOff } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type ApiStatus = "checking" | "online" | "offline";

const API_HEALTH_URL = process.env.NEXT_PUBLIC_API_HEALTH_URL;
const POLL_INTERVAL_MS = 10_000;
const REQUEST_TIMEOUT_MS = 5_000;

function MotionWarningLogo({
  isChecking = false,
}: {
  isChecking?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
      {/* Ambient glow behind the triangle */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          animate={{
            scale: isChecking ? [1, 1.16, 1] : [1, 1.12, 1],
            opacity: isChecking ? [0.25, 0.55, 0.25] : [0.2, 0.42, 0.2],
          }}
          transition={{
            duration: isChecking ? 1.5 : 2.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 rounded-2xl bg-blue-500/25 blur-xl"
        />
      )}

      {/* Outer frame */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : isChecking
              ? { scale: [1, 1.05, 1] }
              : { opacity: [0.85, 1, 0.85] }
        }
        transition={{
          duration: isChecking ? 1.4 : 2.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 rounded-2xl border border-blue-400/25 bg-blue-500/10"
      />

      {/* Original warning triangle SVG with motion */}
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="38"
        height="38"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="relative text-blue-400"
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : isChecking
              ? { scale: [0.96, 1.04, 0.96] }
              : { rotate: [0, -4, 4, -2, 2, 0] }
        }
        transition={
          isChecking
            ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.75, delay: 0.35, ease: "easeInOut" }
        }
      >
        <motion.path
          d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z"
          initial={prefersReducedMotion ? false : { pathLength: 0.25, opacity: 0.6 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M12 8v4"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.25, ease: "easeOut" }}
        />
        <motion.circle
          cx="12"
          cy="16"
          r="0.75"
          fill="currentColor"
          animate={
            prefersReducedMotion
              ? undefined
              : { opacity: [1, 0.25, 1], scale: [1, 1.25, 1] }
          }
          style={{ transformOrigin: "12px 16px" }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.svg>
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1] as const,
      staggerChildren: 0.07,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.98,
    transition: { duration: 0.22 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<ApiStatus>("checking");
  const [isRetrying, setIsRetrying] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkApi = useCallback(async (manual = false) => {
    if (manual) {
      setIsRetrying(true);
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );

    try {
      if (!API_HEALTH_URL) {
        throw new Error("API health URL is not configured.");
      }

      const healthUrl = `${API_HEALTH_URL.replace(/\/+$/, "")}/`;
      const response = await fetch(healthUrl, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("API is unavailable.");
      }

      const data = (await response.json()) as { success?: boolean };
      if (data.success !== true) {
        throw new Error("API health check failed.");
      }

      setStatus("online");
    } catch {
      setStatus("offline");
    } finally {
      window.clearTimeout(timeout);
      setLastChecked(new Date());
      if (manual) {
        setIsRetrying(false);
      }
    }
  }, []);

  useEffect(() => {
    void checkApi();

    const interval = window.setInterval(() => {
      void checkApi();
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [checkApi]);

  return (
    <AnimatePresence mode="wait">
      {status === "checking" && (
        <motion.main
          key="checking-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="dark flex min-h-screen items-center justify-center bg-background px-6 text-foreground"
        >
          <Card className="w-full max-w-sm border-border/70 bg-card/85 backdrop-blur">
            <CardContent className="flex flex-col items-center gap-5 py-10 text-center">
              <MotionWarningLogo isChecking />
              <div className="space-y-1">
                <p className="text-sm font-medium">Connecting to Technova...</p>
                <p className="text-xs text-muted-foreground">
                  Verifying API health before loading the app...
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.main>
      )}

      {status === "offline" && (
        <motion.main
          key="offline-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="dark relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12 text-foreground"
        >
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-lg"
          >
            <Card className="w-full border-border/70 bg-card/90 shadow-2xl backdrop-blur">
              <CardHeader className="items-center space-y-4 text-center">
                <motion.div variants={itemVariants}>
                  <MotionWarningLogo />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <Badge
                    variant="outline"
                    className="border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-400"
                  >
                    Technova
                  </Badge>
                  <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
                    Website Under Maintenance
                  </CardTitle>
                  <CardDescription className="mx-auto max-w-md text-sm leading-6">
                    We&apos;re currently experiencing a service interruption.
                    Our website is temporarily unavailable while we restore our
                    services.
                  </CardDescription>
                </motion.div>
              </CardHeader>

              <CardContent className="space-y-4">
                <motion.div variants={itemVariants}>
                  <Alert
                    variant="destructive"
                    className="border-destructive/40 bg-destructive/10 text-foreground"
                  >
                    <WifiOff className="h-4 w-4 text-destructive" />
                    <AlertTitle className="flex items-center justify-between gap-2 text-sm">
                      <span>Service temporarily unavailable</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                        Offline
                      </span>
                    </AlertTitle>
                    <AlertDescription className="text-xs text-muted-foreground">
                      This page automatically checks every 10 seconds and will
                      restore once services are back online.
                    </AlertDescription>
                  </Alert>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground"
                >
                  <span>Last check</span>
                  <span className="font-mono text-foreground/80">
                    {lastChecked ? lastChecked.toLocaleTimeString() : "Pending"}
                  </span>
                </motion.div>
              </CardContent>

              <Separator />

              <CardFooter className="flex flex-col gap-4 pt-6">
                <motion.div
                  variants={itemVariants}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  className="w-full"
                >
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    disabled={isRetrying}
                    onClick={() => void checkApi(true)}
                  >
                    <RefreshCw
                      className={`mr-2 h-4 w-4 ${
                        isRetrying ? "animate-spin" : ""
                      }`}
                    />
                    {isRetrying ? "Checking status..." : "Retry connection"}
                  </Button>
                </motion.div>

                <motion.p
                  variants={itemVariants}
                  className="text-center text-xs text-muted-foreground"
                >
                  &copy; {new Date().getFullYear()} Technova. All rights
                  reserved.
                </motion.p>
              </CardFooter>
            </Card>
          </motion.div>
        </motion.main>
      )}

      {status === "online" && (
        <motion.div
          key="online-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}