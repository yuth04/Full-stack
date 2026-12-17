import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-16">
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 1. Hero Carousel */}
        <section className="pt-6">
          <Skeleton className="h-[400px] w-full rounded-3xl sm:h-[500px] lg:h-[600px]" />
        </section>

        {/* 2. Feature Bar */}
        <section className="py-8">
          <div className="grid grid-cols-2 gap-4 rounded-2xl  bg-card p-5  md:grid-cols-4 md:p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-11 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24 rounded-md" />
                  <Skeleton className="h-3 w-32 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Popular Products */}
        <section className="py-10">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-7 w-56 rounded-md" />
            <Skeleton className="h-4 w-72 rounded-md" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </section>

        {/* 4. Promo Banner */}
        <section className="py-8">
          <Skeleton className="h-[320px] w-full rounded-3xl md:h-[380px]" />
        </section>

        {/* 5. Shop by Brand */}
        <section className="py-10">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-7 w-48 rounded-md" />
            <Skeleton className="h-4 w-64 rounded-md" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex min-h-36 flex-col items-center justify-center rounded-2xl  bg-card p-5"
              >
                <Skeleton className="mb-3 size-14 rounded-2xl" />
                <Skeleton className="h-4 w-16 rounded-md" />
              </div>
            ))}
          </div>
        </section>

        {/* 6. Best Deals */}
        <section className="py-10">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-7 w-40 rounded-md" />
            <Skeleton className="h-4 w-64 rounded-md" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </section>

        {/* 7. Newsletter */}
        <section className="py-10">
          <Skeleton className="h-[240px] w-full rounded-3xl md:h-[260px]" />
        </section>
      </main>

      {/* 8. Footer */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-t pt-16 pb-8">
          <div className="mb-12 grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4">
            {/* Brand column */}
            <div className="space-y-4">
              <Skeleton className="h-7 w-32 rounded-md" />
              <Skeleton className="h-4 w-48 rounded-md" />
              <div className="flex gap-2 pt-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="size-9 rounded-full" />
                ))}
              </div>
            </div>
            {/* 3 link columns */}
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="mb-4 h-4 w-24 rounded-md" />
                {Array.from({ length: 4 }).map((_, j) => (
                  <Skeleton key={j} className="h-4 w-28 rounded-md" />
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center justify-between gap-4 pt-8 md:flex-row">
            <Skeleton className="h-4 w-48 rounded-md" />
            <div className="flex gap-5">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Reusable card skeleton inside the same file */
function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-2xl bg-card p-4">
      <Skeleton className="mb-4 aspect-square w-full rounded-xl" />
      <Skeleton className="mb-2 h-5 w-3/4 rounded-md" />
      <Skeleton className="mb-3 h-3 w-1/2 rounded-md" />
      <div className="mb-4 flex items-center gap-1.5">
        <Skeleton className="size-4 rounded-full" />
        <Skeleton className="h-3.5 w-8 rounded-md" />
        <Skeleton className="h-3.5 w-12 rounded-md" />
      </div>
      <div className="mt-auto flex items-end justify-between pt-2">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-20 rounded-md" />
          <Skeleton className="h-3.5 w-14 rounded-md" />
        </div>
        <Skeleton className="size-10 rounded-full" />
      </div>
    </div>
  );
}