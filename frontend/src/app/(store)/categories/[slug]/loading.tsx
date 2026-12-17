import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";

export default function CategoryLoading() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
      {/* Top Action Skeleton */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-28 rounded-md" />
      </div>

      {/* Category Hero Card Skeleton */}
      <Card className="overflow-hidden border-border/60 bg-gradient-to-br from-card via-card to-muted/40 shadow-xs">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          {/* Image Placeholder */}
          <Skeleton className="size-20 shrink-0 rounded-2xl sm:size-24" />

          {/* Text & Badge Placeholders */}
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-8 w-48 rounded-lg sm:h-9 sm:w-64" />
            <div className="space-y-1.5 pt-0.5">
              <Skeleton className="h-4 w-full max-w-2xl" />
              <Skeleton className="h-4 w-2/3 max-w-lg" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Filtered Product Grid Skeleton */}
      <section aria-label="Loading category products">
        <ProductGridSkeleton limit={20} />
      </section>
    </main>
  );
}
