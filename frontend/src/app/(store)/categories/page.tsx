"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  ArrowUpRight,
  PackageX,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { SafeImage } from "@/features/catalog/components/SafeImage";
import { useCategories } from "@/features/catalog/hooks/useCategories";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.15 },
  },
};

export default function CategoriesPage() {
  const { data: categories, isLoading, isError, refetch } = useCategories();
  const [query, setQuery] = React.useState("");

  const filteredCategories = React.useMemo(() => {
    if (!categories) return [];
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q),
    );
  }, [categories, query]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-24 lg:pb-8">
      {/* Animated Header + Live Search */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
              <LayoutGrid className="size-4" />
            </span>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Categories
            </h1>
            {!isLoading && !isError && categories && (
              <Badge
                variant="secondary"
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums"
              >
                {filteredCategories.length}
                {query.trim() ? ` / ${categories.length}` : ""}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Explore hardware, accessories, and gear by category.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter categories..."
            aria-label="Filter categories"
            className="h-9 rounded-full bg-muted/40 pl-8 pr-8 text-xs transition-colors focus-visible:bg-background"
          />
          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Card
              key={i}
              className="overflow-hidden rounded-2xl border-border/60 py-0 shadow-none"
            >
              <Skeleton className="aspect-square w-full rounded-none" />
              <CardContent className="p-2.5">
                <Skeleton className="h-3.5 w-3/4 rounded-md" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="rounded-2xl border-dashed py-12 shadow-none">
            <CardContent className="flex flex-col items-center justify-center text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <PackageX className="size-5" />
              </div>
              <h2 className="mt-3.5 text-sm font-semibold">
                Couldn&apos;t load categories
              </h2>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Something went wrong while fetching categories. Please try again.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => refetch()}
                className="mt-4 h-8 gap-1.5 rounded-full px-4 text-xs"
              >
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Empty / No Match State */}
      {!isLoading && !isError && filteredCategories.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="rounded-2xl border-dashed py-12 shadow-none">
            <CardContent className="flex flex-col items-center justify-center text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <LayoutGrid className="size-5" />
              </div>
              <h2 className="mt-3.5 text-sm font-semibold">
                {query.trim()
                  ? `No match for "${query.trim()}"`
                  : "No categories yet"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {query.trim()
                  ? "Try a different keyword or clear the filter."
                  : "Categories will appear here once added."}
              </p>
              {query.trim() && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery("")}
                  className="mt-4 h-8 rounded-full px-4 text-xs"
                >
                  Clear filter
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Animated Compact Modern Grid */}
      {!isLoading && !isError && filteredCategories.length > 0 && (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredCategories.map((category) => (
              <motion.div
                key={category.id}
                layout
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  href={`/categories/${category.slug}`}
                  aria-label={`Shop ${category.name}`}
                  className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Card className="h-full overflow-hidden rounded-2xl border-border/60 bg-card/80 py-0 shadow-none backdrop-blur-xs transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:bg-card group-hover:shadow-md">
                    {/* Square Thumbnail with Subtle Hover Gradient */}
                    <div className="relative aspect-square w-full overflow-hidden bg-muted/60">
                      <SafeImage
                        src={category.imageUrl}
                        alt={category.name}
                        fallbackText={category.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 16vw"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>

                    {/* Compact Footer */}
                    <CardContent className="flex items-center justify-between gap-1.5 p-2.5">
                      <span className="line-clamp-1 text-xs font-medium tracking-tight text-foreground/90 transition-colors group-hover:text-primary">
                        {category.name}
                      </span>
                      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </main>
  );
}