"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { ACCOUNT_MENU_LINKS, getDisplayEmail, getDisplayName, getInitials, getRoleName, UserLike } from "../utils/account-drawer";

type AccountDrawerAuthenticatedProps = {
  user: UserLike;
  pathname: string;
  isLoggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
};

export function AccountDrawerAuthenticated({
  user,
  pathname,
  isLoggingOut,
  onClose,
  onLogout,
}: AccountDrawerAuthenticatedProps) {
  const displayName = getDisplayName(user);
  const displayEmail = getDisplayEmail(user);
  const displayRole = getRoleName(user?.role);
  const initials = getInitials(displayName, displayEmail);

  return (
    <>
      <DrawerHeader className="p-0 pb-4">
        <div className="flex items-center gap-3 border-b border-border/60 pb-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
            {initials}
          </div>

          <div className="min-w-0 flex-1 text-left">
            <div className="flex items-center gap-2">
              <DrawerTitle className="truncate text-base font-bold leading-tight">
                {displayName}
              </DrawerTitle>
              {displayRole ? (
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {displayRole}
                </span>
              ) : null}
            </div>
            {displayEmail ? (
              <p className="truncate text-sm text-muted-foreground">
                {displayEmail}
              </p>
            ) : null}
          </div>
        </div>
      </DrawerHeader>

      <div className="flex-1 space-y-1">
        {ACCOUNT_MENU_LINKS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active && "bg-muted",
              )}
            >
              <Icon className="size-4 text-muted-foreground" />
              {item.name}
            </Link>
          );
        })}
      </div>

      <DrawerFooter className="border-t border-border/60 p-0 pt-3">
        <Button
          type="button"
          variant="ghost"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="w-full justify-start gap-3 px-2 text-red-600 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
        >
          <LogOut className="size-4" />
          {isLoggingOut ? "Logging out..." : "Log out"}
        </Button>
      </DrawerFooter>
    </>
  );
}