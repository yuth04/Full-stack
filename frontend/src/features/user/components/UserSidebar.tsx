"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { USER_NAV, USER_LOGOUT } from "@/features/user/config/nav";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { getInitials } from "@/features/auth/utils/get-initials";

export function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user } = useAuth();
  const logoutMutation = useLogout();

  const fullName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : "Guest";

  const isActive = (href: string) =>
    href === "/user"
      ? pathname === "/user"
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
    <nav aria-label="User navigation" className="sticky top-6 space-y-1">
      <div className="mb-4 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {user ? getInitials(user.firstName, user.lastName) : "U"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{fullName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email ?? ""}
            </p>
          </div>
        </div>
      </div>

      <ul className="space-y-0.5">
        {USER_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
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
                <Icon className="size-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="!mt-6 border-t pt-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
        >
          {logoutMutation.isPending ? (
            <Loader2 className="size-4 shrink-0 animate-spin" />
          ) : (
            <USER_LOGOUT.icon className="size-4 shrink-0" />
          )}
          <span>
            {logoutMutation.isPending ? "Logging out..." : USER_LOGOUT.name}
          </span>
        </button>
      </div>
    </nav>
  );
}
