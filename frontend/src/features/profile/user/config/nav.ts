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
  { name: "Profile", href: "/profile", icon: User },
  { name: "Orders", href: "/profile/orders", icon: Package },
  // { name: "Wishlist", href: "/user/wishlist", icon: Heart },
  { name: "Addresses", href: "/profile/addresses", icon: MapPin },
  { name: "Payments", href: "/profile/payments", icon: CreditCard },
  { name: "Settings", href: "/profile/settings", icon: Settings },
  { name: "Notifications", href: "/profile/notifications", icon: Bell },
] as const;

export const USER_LOGOUT = { name: "Log out", href: "/logout", icon: LogOut } as const;