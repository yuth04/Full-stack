"use client";

import Link from "next/link";
import { Tag, ArrowRight, PackageX } from "lucide-react";
import { SafeImage } from "@/features/catalog/components/SafeImage";
import { useBrands } from "@/features/catalog/hooks/useBrands";

export default function BrandsPage() {
  const { data: brands, isLoading, isError, refetch } = useBrands();

  // Guard against envelope response just in case
  const brandList = Array.isArray(brands) ? brands : [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 pb-24 lg:pb-8">
      <header className="mb-6 flex items-center gap-3">
        <Tag className="size-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
      </header>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border bg-muted/50"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
          <PackageX className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Couldn't load brands.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && brandList.length === 0 && (
        <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          No brands available yet.
        </div>
      )}

      {/* Data Grid */}
      {!isLoading && !isError && brandList.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brandList.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              aria-label={`Shop ${brand.name}`}
              className="group flex flex-col items-center justify-center rounded-xl border bg-card p-6 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
            >
              <div className="relative mb-4 flex size-16 items-center justify-center overflow-hidden rounded-xl bg-muted transition-colors group-hover:bg-primary/10">
                <SafeImage
                  src={brand.logoUrl}
                  alt={brand.name}
                  fallbackText={brand.name}
                  fill
                  className="object-contain p-2"
                  sizes="64px"
                />
              </div>
              
              <span className="text-sm font-semibold tracking-tight group-hover:text-primary">
                {brand.name}
              </span>
              
              {brand.description && (
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                  {brand.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}