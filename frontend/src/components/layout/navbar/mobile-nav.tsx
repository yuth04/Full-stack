"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, LayoutGrid, UserRound } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { useCartStore } from "@/features/shop/cart/store/cart.store";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  AccountDrawer,
  isAccountRouteActive,
} from "@/features/account/components/account-drawer";

const NAV_LINKS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Products", href: "/products", icon: ShoppingBag },
  { name: "Categories", href: "/categories", icon: LayoutGrid },
];

const INDICATOR_TRANSITION = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
};

export function MobileNav() {
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const { isAuthenticated, isLoading } = useAuth();

  // Keep SSR and initial client render identical to prevent hydration mismatch,
  // while still treating loading as authenticated so "Account" never flashes on refresh.
  const showAsAuthenticated = mounted
    ? isLoading
      ? true
      : isAuthenticated
    : true;

  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const accountActive = isAccountRouteActive(pathname);

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;

            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.name}
                href={link.href}
                aria-label={link.name}
                aria-current={isActive ? "page" : undefined}
                className="relative flex h-full flex-col items-center justify-center gap-1 pt-1 text-[11px] font-medium"
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    className="absolute bottom-0 h-[2px] w-8 rounded-full bg-primary"
                    transition={INDICATOR_TRANSITION}
                  />
                )}

                <div className="relative">
                  <Icon
                    className={cn(
                      "size-5 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  />

                  {/* {mounted && link.href === "/products" && cartCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )} */}
                </div>

                <span
                  className={cn(
                    isActive
                      ? "font-semibold text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {link.name}
                </span>
              </Link>
            );
          })}

          {/* ACCOUNT TAB */}
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label={
              showAsAuthenticated ? "Open account menu" : "Open account options"
            }
            aria-current={accountActive ? "page" : undefined}
            className="relative flex h-full flex-col items-center justify-center gap-1 pt-1 text-[11px] font-medium"
          >
            {accountActive && (
              <motion.span
                layoutId="mobile-nav-indicator"
                className="absolute bottom-0 h-[2px] w-8 rounded-full bg-primary"
                transition={INDICATOR_TRANSITION}
              />
            )}

            <UserRound
              className={cn(
                "size-5",
                accountActive ? "text-primary" : "text-muted-foreground",
              )}
            />

            <span
              className={
                accountActive
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {showAsAuthenticated ? "Profile" : "Account"}
            </span>
          </button>
        </div>
      </nav>

      <AccountDrawer open={accountOpen} onOpenChange={setAccountOpen} />
    </>
  );
}
