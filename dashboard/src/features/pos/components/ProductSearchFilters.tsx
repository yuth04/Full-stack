"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PosCategory } from "../types/pos";

interface ProductSearchFiltersProps {
  search: string;
  categoryId: string;
  categories: PosCategory[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
}

export function ProductSearchFilters({
  search,
  categoryId,
  categories,
  onSearchChange,
  onCategoryChange,
}: ProductSearchFiltersProps) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search laptops by name, SKU, or spec…"
          className="h-10 pl-9 pr-9"
          aria-label="Search products"
        />
        {search && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute right-1 top-1/2 -translate-y-1/2"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>
      {categories.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => onCategoryChange("")}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              !categoryId
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-muted"
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(String(category.id))}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                categoryId === String(category.id)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}