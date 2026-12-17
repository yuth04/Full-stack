"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Ghost } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-4 text-center">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -z-10 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px] sm:h-[500px] sm:w-[500px]" />

      {/* Floating Ghost Icon */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: [0, -10, 0] }}
        transition={{
          opacity: { duration: 0.5 },
          y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
        }}
        className="mb-8 rounded-full bg-muted p-6 shadow-sm"
      >
        <Ghost className="size-12 text-muted-foreground" />
      </motion.div>

      {/* 404 Text */}
      <motion.h1
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-gradient-to-br from-foreground to-foreground/50 bg-clip-text text-7xl font-extrabold tracking-tighter text-transparent sm:text-9xl"
      >
        404
      </motion.h1>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-4 max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Page not found
        </h2>
        <p className="text-muted-foreground">
          Sorry, we couldn't find the page you're looking for. It might have
          been moved, deleted, or never existed.
        </p>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-8 flex flex-col gap-4 sm:flex-row"
      >
        {/* FIX: Replaced Button asChild with a Link styled as a button */}
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>

        <Link
          href="/products"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-input bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          Browse Products
        </Link>
      </motion.div>
    </div>
  );
}
