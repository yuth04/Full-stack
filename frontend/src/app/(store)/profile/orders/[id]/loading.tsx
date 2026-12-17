import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";

export default function OrderDetailLoading() {
  return (
    <div>
      <UserMobileTabs />

      {/* Back link */}
      <div className="mb-4 h-4 w-28 animate-pulse rounded-md bg-muted" />

      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Items card */}
        <section className="rounded-xl border bg-card p-5 lg:col-span-2">
          <div className="mb-4 h-4 w-16 animate-pulse rounded-md bg-muted" />
          <ul className="divide-y">
            {Array.from({ length: 3 }).map((_, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 shrink-0 animate-pulse rounded-lg bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-36 animate-pulse rounded-md bg-muted" />
                    <div className="h-3 w-12 animate-pulse rounded-md bg-muted" />
                  </div>
                </div>
                <div className="h-4 w-14 animate-pulse rounded-md bg-muted" />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-4">
            <div className="h-4 w-12 animate-pulse rounded-md bg-muted" />
            <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
          </div>
        </section>

        {/* Meta cards */}
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <section key={i} className="rounded-xl border bg-card p-5">
              <div className="mb-3 h-4 w-32 animate-pulse rounded-md bg-muted" />
              <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
              <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded-md bg-muted" />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}