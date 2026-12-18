"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { cn } from "@/lib/utils";

import { MobileNav } from "./mobile-nav";
import { DesktopNav } from "./desktop-nav";
import { SearchBar } from "./search-bar";
import { CartButton } from "./cart-button";
import { ThemeToggle } from "../theme-toggle";
import { WishlistNavButton } from "./wishlist-button";
import { UserMenu } from "./user-menu";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function Navbar() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = React.useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const scrolled = latest > 20;
    setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
  });

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: EASE_60FPS }}
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow] duration-200 will-change-transform",
          isScrolled
            ? "border-border/70 bg-background/85 shadow-xs backdrop-blur-md"
            : "border-transparent bg-background/95 backdrop-blur-xs",
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          {/* LEFT: AERO Wordmark Only */}
          <div className="flex flex-1 items-center">
            <motion.div
              whileHover="hover"
              whileTap="tap"
              initial="rest"
              animate="rest"
              className="will-change-transform"
            >
              <Link
                href="/"
                scroll={true}
                onClick={(e) => {
                  if (window.location.pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }
                }}
                className="group inline-flex shrink-0 items-baseline gap-1 rounded-lg py-1 pr-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <motion.span
                  variants={{
                    rest: { x: 0 },
                    hover: { x: 1.5 },
                    tap: { scale: 0.96, x: 0 },
                  }}
                  transition={{ duration: 0.2, ease: EASE_60FPS }}
                  className="bg-gradient-to-r from-foreground via-foreground to-foreground/75 bg-clip-text text-xl font-extrabold tracking-tight text-transparent will-change-transform"
                >
                  Technova
                </motion.span>
                <motion.span
                  variants={{
                    rest: { scale: 1, opacity: 0.85 },
                    hover: { scale: 1.35, opacity: 1 },
                    tap: { scale: 0.9 },
                  }}
                  transition={{ duration: 0.2, ease: EASE_60FPS }}
                  className="size-1.5 rounded-full bg-primary will-change-transform"
                />
              </Link>
            </motion.div>
          </div>

          {/* MIDDLE: Desktop Nav */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.05, ease: EASE_60FPS }}
            className="hidden items-center justify-center lg:flex"
          >
            <React.Suspense fallback={null}>
              <DesktopNav />
            </React.Suspense>
          </motion.div>

          {/* RIGHT: Actions */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.09, ease: EASE_60FPS }}
            className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2.5"
          >
            <SearchBar />
            <ThemeToggle />
            <WishlistNavButton />
            <CartButton />
            <div className="hidden lg:flex">
              <UserMenu />
            </div>
          </motion.div>
        </div>
      </motion.header>

      {/* MOBILE BOTTOM NAV */}
      <React.Suspense fallback={<div className="h-10 w-10" />}>
        <MobileNav />
      </React.Suspense>
    </>
  );
}
