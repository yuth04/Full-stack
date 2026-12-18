"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, X } from "lucide-react";

interface ShopToolbarProps {
  totalProducts: number;
  currentPage: number;
  limit: number;
  search: string;
  sort: string;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onOpenMobileFilters: () => void;
}

export function ShopToolbar({
  totalProducts,
  currentPage,
  limit,
  search,
  onSearchChange,
  onOpenMobileFilters,
}: ShopToolbarProps) {
  const start = totalProducts === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, totalProducts);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center"
    >
      {/* Title & Animated Result Count */}
      <div className="flex-1">
        <h1 className="mb-1.5 text-3xl font-bold tracking-tight">
          All Products
        </h1>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={`${start}-${end}-${totalProducts}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="text-sm text-muted-foreground tabular-nums"
          >
            Showing {start}-{end} of {totalProducts} results
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex items-center gap-3">
        <motion.div
          whileFocus={{ scale: 1.01 }}
          className="relative w-full md:w-72"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="h-9 rounded-full bg-background pl-9 pr-9 shadow-none transition-all duration-200 focus-visible:ring-2"
          />

          <AnimatePresence>
            {search && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.15 }}
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div whileTap={{ scale: 0.96 }} className="md:hidden">
          <Button
            type="button"
            variant="outline"
            className="h-9 shrink-0 rounded-full"
            onClick={onOpenMobileFilters}
          >
            <SlidersHorizontal className="mr-2 size-4" />
            Filters
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
