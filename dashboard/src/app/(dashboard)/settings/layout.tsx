"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Store,
  CreditCard,
  Bell,
  Shield,
  Users,
  Palette,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/settings/account", label: "Account", icon: User },
  { href: "/settings/store", label: "Store", icon: Store },
  { href: "/settings/team", label: "Team", icon: Users },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
  { href: "/settings/notifications", label: "Notifications", icon: Bell },
  { href: "/settings/security", label: "Security", icon: Shield },
  { href: "/settings/integrations", label: "Integrations", icon: Link2 },
];
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="w-full space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, billing, and notification preferences.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left nav */}
        <nav className="flex gap-1 overflow-x-auto lg:w-56 lg:flex-col">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
