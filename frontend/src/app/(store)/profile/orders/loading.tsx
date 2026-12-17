import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";

export default function OrdersLoading() {
  return (
    <div>
      <UserMobileTabs />

      {/* Header */}
      <div className="mb-6 space-y-2">
        <div className="h-7 w-44 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
      </div>

      {/* Filter pills */}
      <div className="mb-5 flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-7 w-20 shrink-0 animate-pulse rounded-full bg-muted"
          />
        ))}
      </div>

      {/* Order cards */}
      <ul className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <li key={i}>
            <div className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="size-10 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="space-y-1.5">
                  <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                  <div className="h-3 w-32 animate-pulse rounded-md bg-muted" />
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
                <div className="hidden h-4 w-14 animate-pulse rounded-md bg-muted sm:block" />
                <div className="size-4 animate-pulse rounded bg-muted" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}