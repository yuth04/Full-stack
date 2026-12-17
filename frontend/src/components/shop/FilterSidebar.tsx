"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { useCategories } from "@/features/catalog/hooks/useCategories";
import { useBrands } from "@/features/catalog/hooks/useBrands";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface FilterSidebarProps {
  category?: string;
  brand?: string;
  price?: string;
  onCategoryChange: (slug?: string) => void;
  onBrandChange: (slug?: string) => void;
  onPriceChange: (value?: string) => void;
}

const PRICE_OPTIONS = [
  { value: "0-500", label: "Under $500" },
  { value: "500-1000", label: "$500 - $1000" },
  { value: "1000+", label: "Over $1000" },
];

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

function FilterGroupSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2.5 pt-1">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-2.5">
          <Skeleton className="size-4 rounded-sm" />
          <Skeleton className="h-4 w-28" />
        </div>
      ))}
    </div>
  );
}

interface FilterSectionDropdownProps {
  title: string;
  defaultOpen?: boolean;
  isLoading?: boolean;
  children: React.ReactNode;
}

function FilterSectionDropdown({
  title,
  defaultOpen = true,
  isLoading = false,
  children,
}: FilterSectionDropdownProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform duration-150 will-change-transform",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_60FPS }}
            className="overflow-hidden"
          >
            <div className="pt-2.5">
              {isLoading ? <FilterGroupSkeleton /> : children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FilterSidebar({
  category,
  brand,
  price,
  onCategoryChange,
  onBrandChange,
  onPriceChange,
}: FilterSidebarProps) {
  const [mounted, setMounted] = React.useState(false);
  const { data: categories, isLoading: catLoading } = useCategories();
  const { data: brands, isLoading: brandLoading } = useBrands();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeCount = [category, brand, price].filter(Boolean).length;

  const handleResetAll = () => {
    onCategoryChange(undefined);
    onBrandChange(undefined);
    onPriceChange(undefined);
  };

  if (!mounted) {
    return (
      <aside className="hidden w-64 shrink-0 lg:block">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-3">
            <Skeleton className="h-5 w-24" />
          </CardHeader>
          <CardContent className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <FilterGroupSkeleton />
              </div>
            ))}
          </CardContent>
        </Card>
      </aside>
    );
  }

  return (
    <motion.aside
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.28, ease: EASE_60FPS }}
      className="hidden w-64 shrink-0 will-change-transform lg:block"
    >
      <Card className="sticky top-20 border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Filters</CardTitle>
          </div>

          <AnimatePresence>
            {activeCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.14, ease: EASE_60FPS }}
                className="will-change-transform"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetAll}
                  className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3" />
                  Reset ({activeCount})
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Categories Dropdown */}
          <FilterSectionDropdown title="Categories" isLoading={catLoading}>
            <div className="space-y-2.5">
              {(categories ?? []).map((cat) => {
                const id = `filter-category-${cat.id}`;
                const checked = category === cat.slug;

                return (
                  <div key={cat.id} className="flex items-center gap-2.5">
                    <Checkbox
                      id={id}
                      checked={checked}
                      onCheckedChange={(nextChecked) =>
                        onCategoryChange(nextChecked ? cat.slug : undefined)
                      }
                    />
                    <Label
                      htmlFor={id}
                      className="cursor-pointer text-sm font-normal leading-none text-foreground/90 transition-colors duration-150 hover:text-primary"
                    >
                      {cat.name}
                    </Label>
                  </div>
                );
              })}
            </div>
          </FilterSectionDropdown>

          <Separator />

          {/* Brands Dropdown */}
          <FilterSectionDropdown title="Brands" isLoading={brandLoading}>
            <div className="space-y-2.5">
              {(brands ?? []).map((brandItem) => {
                const id = `filter-brand-${brandItem.id}`;
                const checked = brand === brandItem.slug;

                return (
                  <div key={brandItem.id} className="flex items-center gap-2.5">
                    <Checkbox
                      id={id}
                      checked={checked}
                      onCheckedChange={(nextChecked) =>
                        onBrandChange(nextChecked ? brandItem.slug : undefined)
                      }
                    />
                    <Label
                      htmlFor={id}
                      className="cursor-pointer text-sm font-normal leading-none text-foreground/90 transition-colors duration-150 hover:text-primary"
                    >
                      {brandItem.name}
                    </Label>
                  </div>
                );
              })}
            </div>
          </FilterSectionDropdown>

          <Separator />

          {/* Price Range Dropdown */}
          <FilterSectionDropdown title="Price Range">
            <RadioGroup
              value={price ?? ""}
              onValueChange={(val) =>
                onPriceChange(val === "" ? undefined : val)
              }
              className="space-y-2.5"
            >
              {PRICE_OPTIONS.map((opt) => {
                const id = `filter-price-${opt.value}`;
                const isSelected = price === opt.value;

                return (
                  <div key={opt.value} className="flex items-center gap-2.5">
                    <RadioGroupItem
                      value={opt.value}
                      id={id}
                      onClick={() => {
                        if (isSelected) onPriceChange(undefined);
                      }}
                    />
                    <Label
                      htmlFor={id}
                      className="cursor-pointer text-sm font-normal leading-none text-foreground/90 transition-colors duration-150 hover:text-primary"
                    >
                      {opt.label}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </FilterSectionDropdown>
        </CardContent>
      </Card>
    </motion.aside>
  );
}