import {
  User,
  Package,
  Heart,
  MapPin,
  CreditCard,
  Settings,
  Bell,
  LogOut,
} from "lucide-react";

export const USER_NAV = [
  { name: "Profile", href: "/user", icon: User },
  { name: "Orders", href: "/user/orders", icon: Package },
  { name: "Wishlist", href: "/user/wishlist", icon: Heart },
  { name: "Addresses", href: "/user/addresses", icon: MapPin },
  { name: "Payments", href: "/user/payments", icon: CreditCard },
  { name: "Settings", href: "/user/settings", icon: Settings },
  { name: "Notifications", href: "/user/notifications", icon: Bell },
] as const;

export const USER_LOGOUT = { name: "Log out", href: "/logout", icon: LogOut } as const;