"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { USER_NAV } from "@/features/user/config/nav";

const MOBILE_TABS = USER_NAV.filter((i) =>
  ["/user", "/user/orders", "/user/wishlist", "/user/settings"].includes(i.href),
);

export function UserMobileTabs() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/user"
      ? pathname === "/user"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="User section tabs"
      className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden"
    >
      {MOBILE_TABS.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              active
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}