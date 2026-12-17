"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { SafeImage } from "@/features/catalog/components/SafeImage";

interface BrandHeroBannerProps {
  name: string;
  logoUrl?: string | null;
  description?: string | null;
}

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function BrandHeroBanner({
  name,
  logoUrl,
  description,
}: BrandHeroBannerProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_60FPS }}
      className="mb-8 rounded-3xl border border-border/70 bg-gradient-to-br from-muted/50 via-card to-card p-5 shadow-xs sm:p-7 will-change-transform"
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
      >
        <Link
          href="/brands"
          className="inline-flex items-center gap-1 rounded-full py-0.5 transition-colors duration-150 hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          All Brands
        </Link>
        <span className="opacity-40">/</span>
        <span className="truncate text-foreground">{name}</span>
      </nav>

      {/* Brand Identity Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-background shadow-xs sm:size-24">
          <SafeImage
            src={logoUrl}
            alt={name}
            fallbackText={name}
            fill
            className="object-contain p-3"
            sizes="96px"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            <ShieldCheck className="size-3.5" />
            Authorized Storefront
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {name}
          </h1>

          {description && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
    </motion.section>
  );
}