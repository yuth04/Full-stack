"use client";

import Link from "next/link";
import { CircleHelp, LogIn, Phone, UserPlus, UserRound } from "lucide-react";

import { DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

type AccountDrawerGuestProps = {
  onClose: () => void;
};

export function AccountDrawerGuest({ onClose }: AccountDrawerGuestProps) {
  return (
    <>
      <DrawerHeader className="p-0 pb-6">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-primary" />
          <DrawerTitle className="text-sm font-bold tracking-wider">
            ACCOUNT
          </DrawerTitle>
        </div>
      </DrawerHeader>

      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-primary/5 text-muted-foreground">
          <UserRound className="size-9 stroke-[1.4]" />
        </div>

        <h2 className="text-xl font-bold tracking-tight">Welcome to TechNova</h2>

        <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-muted-foreground">
          Sign in to track orders, manage your wishlist, and enjoy a better
          shopping experience.
        </p>
      </div>

      <div className="space-y-3">
        <Link
          href="/register"
          onClick={onClose}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UserPlus className="size-4" />
          Create Account
        </Link>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <Link
          href="/login"
          onClick={onClose}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogIn className="size-4" />
          Sign In
        </Link>
      </div>

      <div className="mt-6 border-t border-border/60 pt-5">
        <p className="mb-4 text-[11px] font-semibold tracking-[0.15em] text-muted-foreground">
          SUPPORT
        </p>

        <div className="space-y-1">
          <Link
            href="/help"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-1 py-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CircleHelp className="size-4 text-muted-foreground" />
            Help Center
          </Link>

          <Link
            href="/contact"
            onClick={onClose}
            className="mb-6 flex items-center gap-3 rounded-lg px-1 py-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Phone className="size-4 text-muted-foreground" />
            Contact Us
          </Link>
        </div>
      </div>
    </>
  );
}