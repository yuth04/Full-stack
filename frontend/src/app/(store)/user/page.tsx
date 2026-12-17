import Link from "next/link";
import { Package, Heart, MapPin, ArrowRight } from "lucide-react";
import { UserMobileTabs } from "@/features/user/components/UserMobileTabs";

export const metadata = { title: "My Account" };

const STATS = [
  { label: "Orders", value: "12", href: "/user/orders", icon: Package },
  { label: "Wishlist", value: "8", href: "/user/wishlist", icon: Heart },
  { label: "Addresses", value: "2", href: "/user/addresses", icon: MapPin },
];

export default function UserPage() {
  return (
    <div>
      <UserMobileTabs />

      {/* Profile header */}
      <section className="mb-6 flex items-center gap-4 rounded-2xl border bg-card p-5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
          JD
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold tracking-tight">John Doe</h1>
          <p className="truncate text-sm text-muted-foreground">
            john@example.com
          </p>
        </div>
        <Link
          href="/user/settings"
          className="hidden shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent sm:block"
        >
          Edit profile
        </Link>
      </section>

      {/* Stats */}
      <section className="mb-6 grid grid-cols-3 gap-3">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent"
            >
              <Icon className="size-4 text-muted-foreground group-hover:text-primary" />
              <p className="mt-3 text-2xl font-bold tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </Link>
          );
        })}
      </section>

      {/* Recent orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent orders</h2>
          <Link
            href="/user/orders"
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all <ArrowRight className="size-3" />
          </Link>
        </div>

        <ul className="space-y-2">
          {[
            { id: "#ORD-1042", date: "Dec 12, 2024", total: "$129.00", status: "Delivered" },
            { id: "#ORD-1039", date: "Dec 8, 2024", total: "$54.90", status: "Shipped" },
            { id: "#ORD-1031", date: "Dec 1, 2024", total: "$219.50", status: "Processing" },
          ].map((order) => (
            <li key={order.id}>
              <Link
                href={`/user/orders/${order.id.replace("#", "")}`}
                className="flex items-center justify-between rounded-xl border bg-card p-4 text-sm transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <div>
                  <p className="font-medium">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{order.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                    {order.status}
                  </span>
                  <span className="font-semibold">{order.total}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}