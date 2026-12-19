import { UserRound, Package, MapPin, Settings } from "lucide-react";

export const GUEST_ACCOUNT_ROUTES = ["/register", "/login", "/help", "/contact"];

export const ACCOUNT_MENU_LINKS = [
  { name: "Profile", href: "/profile", icon: UserRound },
  { name: "Orders", href: "/orders", icon: Package },
  { name: "Addresses", href: "/addresses", icon: MapPin },
  { name: "Settings", href: "/settings", icon: Settings },
];

export type UserLike = Record<string, unknown> | null | undefined;

export function getRoleName(role: unknown): string {
  if (!role) return "";
  if (typeof role === "string") return role;
  if (typeof role === "object" && "name" in role) {
    const name = (role as { name?: unknown }).name;
    return typeof name === "string" ? name : "";
  }
  return "";
}

export function getDisplayName(user: UserLike): string {
  if (!user) return "Account";
  const candidates = [user.name, user.firstName, user.lastName];
  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "Account";
}

export function getDisplayEmail(user: UserLike): string {
  if (!user) return "";
  return typeof user.email === "string" ? user.email : "";
}

export function getInitials(name: string, email: string): string {
  if (name && name !== "Account") {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }
  return email?.[0]?.toUpperCase() ?? "U";
}

export function isAccountRouteActive(pathname: string): boolean {
  return (
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    GUEST_ACCOUNT_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    )
  );
}