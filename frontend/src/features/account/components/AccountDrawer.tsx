"use client";

import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { isAccountRouteActive, type UserLike } from "../utils/account-drawer";
import { AccountDrawerSkeleton } from "./AccountDrawerSkeleton";
import { AccountDrawerAuthenticated } from "./AccountDrawerAuthenticated";
import { AccountDrawerGuest } from "./AccountDrawerGuest";

export { isAccountRouteActive };

type AccountDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AccountDrawer({ open, onOpenChange }: AccountDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, isAuthenticated, isLoading } = useAuth();
  const logoutMutation = useLogout();

  const closeDrawer = () => onOpenChange(false);

  const handleLogout = () => {
    if (logoutMutation.isPending) return;
    closeDrawer();
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        router.replace("/login");
        router.refresh();
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerTrigger
          render={
            <Button variant="secondary" className="hidden">
              Open Account
            </Button>
          }
        />

        <DrawerContent className="max-h-[85dvh] w-screen max-w-none rounded-t-[28px] border-border/60 bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-4 will-change-transform">
          <DrawerDescription className="sr-only">
            {isAuthenticated
              ? "Manage your account, orders, addresses, and settings."
              : "Sign in, create an account, or access support options."}
          </DrawerDescription>

          {isLoading ? (
            <AccountDrawerSkeleton />
          ) : isAuthenticated ? (
            <AccountDrawerAuthenticated
              user={user as UserLike}
              pathname={pathname}
              isLoggingOut={logoutMutation.isPending}
              onClose={closeDrawer}
              onLogout={handleLogout}
            />
          ) : (
            <AccountDrawerGuest onClose={closeDrawer} />
          )}
        </DrawerContent>
      </Drawer>
    </MotionConfig>
  );
}