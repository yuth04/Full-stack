"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const selectedCategory = categoryId || "all";

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search products or SKU..."
          className="pl-9"
          aria-label="Search products by name or SKU"
        />
      </div>
      <Select
        value={selectedCategory}
        onValueChange={(value) => onCategoryChange(value === "all" ? "" : value ?? "")}
      >
        <SelectTrigger className="w-full sm:w-52" aria-label="Filter products by category">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category.id} value={String(category.id)}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
