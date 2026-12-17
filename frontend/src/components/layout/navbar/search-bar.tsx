"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function SearchBar() {
  const [desktopOpen, setDesktopOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [mounted, setMounted] = React.useState(false);

  const desktopInputRef = React.useRef<HTMLInputElement>(null);
  const mobileInputRef = React.useRef<HTMLInputElement>(null);
  const desktopContainerRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();

  React.useEffect(() => setMounted(true), []);

  // Focus the correct input
  React.useEffect(() => {
    if (desktopOpen) {
      const t = setTimeout(() => desktopInputRef.current?.focus(), 150);
      return () => clearTimeout(t);
    }
    if (mobileOpen) {
      const t = setTimeout(() => mobileInputRef.current?.focus(), 150);
      return () => clearTimeout(t);
    }
  }, [desktopOpen, mobileOpen]);

  // Desktop: close on outside click
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        desktopContainerRef.current &&
        !desktopContainerRef.current.contains(event.target as Node)
      ) {
        setDesktopOpen(false);
      }
    };
    if (desktopOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [desktopOpen]);

  // Mobile: lock body scroll
  React.useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
      setDesktopOpen(false);
      setMobileOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setDesktopOpen(false);
      setMobileOpen(false);
    }
  };

  return (
    <>
      {/* ================= DESKTOP (md+) ================= */}
      <div
        ref={desktopContainerRef}
        className="relative hidden md:flex items-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          {!desktopOpen ? (
            <motion.div
              key="desktop-icon"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDesktopOpen(true)}
                aria-label="Open search"
                className="rounded-full hover:bg-muted"
              >
                <Search className="size-5" />
              </Button>
            </motion.div>
          ) : (
            <motion.form
              key="desktop-input"
              onSubmit={handleSubmit}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 z-20 overflow-hidden"
            >
              <div className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 shadow-md">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                  ref={desktopInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search products..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setDesktopOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* ================= MOBILE (< md) ================= */}
      <div className="flex md:hidden items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen(true)}
          aria-label="Open search"
          className="rounded-full hover:bg-muted"
        >
          <Search className="size-5" />
        </Button>
      </div>

      {/* ================= MOBILE POPUP + BLUR ================= */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                key="mobile-search-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm md:hidden"
              >
                <motion.div
                  initial={{ y: -30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -30, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="mx-4 mt-4"
                >
                  <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 rounded-2xl border bg-background px-4 py-3 shadow-2xl"
                  >
                    <Search className="size-5 shrink-0 text-muted-foreground" />
                    <input
                      ref={mobileInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Search products..."
                      className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close search"
                      className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
