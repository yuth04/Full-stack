"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { USER_NAV, USER_LOGOUT } from "@/features/profile/user/config/nav";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { getInitials } from "@/features/auth/utils/get-initials";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user } = useAuth();
  const logoutMutation = useLogout();

  const fullName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : "Guest";

  const isActive = (href: string) =>
    href === "/profile"
      ? pathname === "/profile"
      : pathname === href || pathname.startsWith(`${href}/`);

  function handleLogout(e: React.MouseEvent) {
    e.preventDefault();
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push("/");
        router.refresh();
      },
    });
  }

  return (
    <motion.nav
      aria-label="User navigation"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: EASE_60FPS }}
      className="sticky top-6 space-y-1 will-change-transform"
    >
      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.04, ease: EASE_60FPS }}
        className="mb-4 rounded-xl border bg-card p-4 will-change-transform"
      >
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.16, ease: EASE_60FPS }}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary will-change-transform"
          >
            {user ? getInitials(user.firstName, user.lastName) : "U"}
          </motion.div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{fullName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email ?? ""}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Nav Items */}
      <ul className="space-y-0.5">
        {USER_NAV.map((item, index) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <motion.li
              key={item.href}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.24,
                delay: 0.08 + index * 0.04,
                ease: EASE_60FPS,
              }}
              className="will-change-transform"
            >
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="user-sidebar-active"
                    className="absolute inset-0 -z-10 rounded-lg bg-primary/10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <motion.div
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.14, ease: EASE_60FPS }}
                  className="flex w-full items-center gap-3 will-change-transform"
                >
                  <Icon className="size-4 shrink-0 transition-colors group-hover:text-primary" />
                  <span>{item.name}</span>
                </motion.div>
              </Link>
            </motion.li>
          );
        })}
      </ul>

      {/* Logout Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.24,
          delay: 0.08 + USER_NAV.length * 0.04,
          ease: EASE_60FPS,
        }}
        className="!mt-6 border-t pt-4"
      >
        <motion.button
          type="button"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.14, ease: EASE_60FPS }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-60 will-change-transform"
        >
          {logoutMutation.isPending ? (
            <Loader2 className="size-4 shrink-0 animate-spin" />
          ) : (
            <USER_LOGOUT.icon className="size-4 shrink-0" />
          )}
          <span>
            {logoutMutation.isPending ? "Logging out..." : USER_LOGOUT.name}
          </span>
        </motion.button>
      </motion.div>
    </motion.nav>
  );
}
