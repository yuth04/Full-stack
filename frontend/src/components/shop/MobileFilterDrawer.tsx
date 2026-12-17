"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { useCategories } from "@/features/catalog/hooks/useCategories";
import { useBrands } from "@/features/catalog/hooks/useBrands";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  category?: string;
  brand?: string;
  price?: string;
  onCategoryChange: (slug?: string) => void;
  onBrandChange: (slug?: string) => void;
  onPriceChange: (value?: string) => void;
  onClear: () => void;
}

const PRICE_OPTIONS = [
  { value: "0-500", label: "Under $500" },
  { value: "500-1000", label: "$500 - $1000" },
  { value: "1000+", label: "Over $1000" },
];

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

function MobileFilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors duration-150 hover:text-foreground"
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
            <div className="pt-2.5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileFilterDrawer({
  isOpen,
  onClose,
  category,
  brand,
  price,
  onCategoryChange,
  onBrandChange,
  onPriceChange,
  onClear,
}: MobileFilterDrawerProps) {
  const { data: categories } = useCategories();
  const { data: brands } = useBrands();

  const activeCount = [category, brand, price].filter(Boolean).length;

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      showSwipeHandle={true}
      swipeDirection="down"
    >
      <DrawerContent className="max-h-[85vh] lg:hidden">
        <DrawerHeader className="flex flex-row items-center justify-between border-b px-4 py-3 text-left">
          <DrawerTitle className="text-base font-semibold">
            Filters{activeCount > 0 ? ` (${activeCount})` : ""}
          </DrawerTitle>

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
                  onClick={onClear}
                  className="h-7 gap-1 px-2 text-xs text-muted-foreground transition-colors duration-150"
                >
                  <RotateCcw className="size-3" />
                  Reset
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DrawerHeader>

        <div className="scroll-fade flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* Categories */}
          <MobileFilterSection title="Categories">
            <div className="space-y-2.5">
              {(categories ?? []).map((cat) => {
                const id = `mobile-category-${cat.id}`;
                return (
                  <div key={cat.id} className="flex items-center gap-2.5">
                    <Checkbox
                      id={id}
                      checked={category === cat.slug}
                      onCheckedChange={(checked) =>
                        onCategoryChange(checked ? cat.slug : undefined)
                      }
                    />
                    <Label
                      htmlFor={id}
                      className="cursor-pointer text-sm font-normal transition-colors duration-150 hover:text-primary"
                    >
                      {cat.name}
                    </Label>
                  </div>
                );
              })}
            </div>
          </MobileFilterSection>

          <Separator />

          {/* Brands */}
          <MobileFilterSection title="Brands">
            <div className="space-y-2.5">
              {(brands ?? []).map((brandItem) => {
                const id = `mobile-brand-${brandItem.id}`;
                return (
                  <div key={brandItem.id} className="flex items-center gap-2.5">
                    <Checkbox
                      id={id}
                      checked={brand === brandItem.slug}
                      onCheckedChange={(checked) =>
                        onBrandChange(checked ? brandItem.slug : undefined)
                      }
                    />
                    <Label
                      htmlFor={id}
                      className="cursor-pointer text-sm font-normal transition-colors duration-150 hover:text-primary"
                    >
                      {brandItem.name}
                    </Label>
                  </div>
                );
              })}
            </div>
          </MobileFilterSection>

          <Separator />

          {/* Price Range */}
          <MobileFilterSection title="Price Range">
            <RadioGroup
              value={price ?? ""}
              onValueChange={(val) =>
                onPriceChange(val === "" ? undefined : val)
              }
              className="space-y-2.5"
            >
              {PRICE_OPTIONS.map((opt) => {
                const id = `mobile-price-${opt.value}`;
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
                      className="cursor-pointer text-sm font-normal transition-colors duration-150 hover:text-primary"
                    >
                      {opt.label}
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </MobileFilterSection>
        </div>

        <DrawerFooter className="flex-row gap-3 border-t pt-3">
          <motion.div
            whileTap={{ scale: 0.97 }}
            className="flex-1 will-change-transform"
          >
            <Button
              type="button"
              variant="outline"
              className="w-full transition-colors duration-150"
              onClick={onClear}
            >
              Clear
            </Button>
          </motion.div>
          <motion.div
            whileTap={{ scale: 0.97 }}
            className="flex-1 will-change-transform"
          >
            <DrawerClose
              render={
                <Button
                  type="button"
                  className="w-full transition-colors duration-150"
                />
              }
            >
              Apply
            </DrawerClose>
          </motion.div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
