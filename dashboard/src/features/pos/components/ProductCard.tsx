"use client";

import * as React from "react";
import Image from "next/image";
import {
  Check,
  ChevronDown,
  Cpu,
  HardDrive,
  MemoryStick,
  Package,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatCurrency } from "@/lib/utils";
import { buildImageUrl } from "@/lib/image";
import type { PosCatalogItem } from "../types/pos";

interface ProductCardProps {
  variants: PosCatalogItem[];
  onAdd: (item: PosCatalogItem) => void;
}

/** Split "16GB / 1TB · ASUS-G16-16-1TB" style names into spec tokens. */
function parseVariant(variant: PosCatalogItem) {
  const raw = variant.variantName?.trim() || "Standard";
  const parts = raw.split("·").map((p) => p.trim());
  const specPart = parts[0] ?? raw;
  const specs = specPart
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    label: specs.length ? specs.join(" / ") : raw,
    specs,
    sku: variant.sku ?? parts[1] ?? "",
  };
}

function SpecIcon({ spec }: { spec: string }) {
  const s = spec.toLowerCase();
  if (s.includes("tb") || s.includes("ssd") || s.includes("hdd"))
    return <HardDrive className="size-2.5 sm:size-3" />;
  if (s.includes("gb") || s.includes("ram"))
    return <MemoryStick className="size-2.5 sm:size-3" />;
  return <Cpu className="size-2.5 sm:size-3" />;
}

export function ProductCard({ variants, onAdd }: ProductCardProps) {
  const firstId = String(variants[0].variantId ?? "product");
  const [selectedId, setSelectedId] = React.useState(firstId);
  const [open, setOpen] = React.useState(false);

  const resolvedId = variants.some(
    (v) => String(v.variantId ?? "product") === selectedId,
  )
    ? selectedId
    : firstId;
  const item =
    variants.find((v) => String(v.variantId ?? "product") === resolvedId) ??
    variants[0];
  const image = buildImageUrl(item.image);
  const hasVariants = variants[0].variantId !== null;
  const parsed = parseVariant(item);
  const inStock = item.availableStock > 0;

  return (
    <Card className="group flex min-w-0 flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-muted to-muted/40">
        {image ? (
          <Image
            src={image}
            alt={item.productName}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="size-8 text-muted-foreground/60 sm:size-10" />
          </div>
        )}

        {item.category && (
          <div className="absolute left-1.5 top-1.5 hidden sm:flex">
            <Badge
              variant="secondary"
              className="bg-background/90 text-[10px] backdrop-blur"
            >
              {item.category.name}
            </Badge>
          </div>
        )}

        <Badge
          variant={inStock ? "secondary" : "destructive"}
          className="absolute right-1.5 top-1.5 bg-background/90 px-1.5 py-0 text-[9px] backdrop-blur sm:right-2 sm:top-2 sm:px-2 sm:py-0.5 sm:text-[10px]"
        >
          {inStock ? `${item.availableStock} left` : "Out"}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-3">
        <div>
          <h3 className="line-clamp-2 text-xs font-semibold leading-tight sm:text-sm">
            {item.productName}
          </h3>
          {hasVariants && (
            <div className="mt-1 flex flex-wrap gap-1 sm:mt-1.5">
              {parsed.specs.slice(0, 2).map((spec) => (
                <span
                  key={spec}
                  className="inline-flex items-center gap-0.5 rounded bg-muted px-1 py-0.5 text-[9px] font-medium text-muted-foreground sm:gap-1 sm:rounded-md sm:px-1.5 sm:text-[10px]"
                >
                  <SpecIcon spec={spec} />
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>

        {hasVariants && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 w-full justify-between px-1.5 text-[11px] font-normal sm:h-8 sm:px-2 sm:text-xs"
                  aria-label={`Choose ${item.productName} variant`}
                />
              }
            >
              <span className="truncate">{parsed.label}</span>
              <ChevronDown className="size-3 shrink-0 text-muted-foreground sm:size-3.5" />
            </PopoverTrigger>
            <PopoverContent className="w-72 p-1" align="start">
              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {variants.length} configuration
                {variants.length !== 1 ? "s" : ""}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {variants.map((variant) => {
                  const v = parseVariant(variant);
                  const active =
                    String(variant.variantId ?? "product") === resolvedId;
                  const out = variant.availableStock < 1;
                  return (
                    <button
                      key={variant.variantId ?? "product"}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSelectedId(String(variant.variantId ?? "product"));
                        setOpen(false);
                      }}
                      className={`flex w-full items-start gap-2 rounded-md p-2 text-left text-xs transition-colors ${
                        active ? "bg-primary/10" : "hover:bg-muted"
                      } ${out ? "opacity-50" : ""}`}
                    >
                      <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                        {active && <Check className="size-3.5 text-primary" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{v.label}</p>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {v.specs.map((spec) => (
                            <span
                              key={spec}
                              className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground"
                            >
                              <SpecIcon spec={spec} />
                              {spec}
                            </span>
                          ))}
                        </div>
                        {v.sku && (
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            SKU {v.sku}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-semibold">
                          {formatCurrency(variant.price)}
                        </p>
                        <p
                          className={`text-[10px] ${
                            out ? "text-destructive" : "text-muted-foreground"
                          }`}
                        >
                          {out
                            ? "Out of stock"
                            : `${variant.availableStock} left`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        )}

        <div className="mt-auto flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-end sm:justify-between sm:gap-2">
          <div className="min-w-0">
            {parsed.sku && (
              <p className="hidden truncate text-[10px] text-muted-foreground sm:block">
                {parsed.sku}
              </p>
            )}
            <p className="text-sm font-bold tabular-nums sm:text-base">
              {formatCurrency(item.price)}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={!inStock}
            onClick={() => onAdd(item)}
            className="h-8 w-full shrink-0 gap-1 rounded-xl px-2.5 text-xs font-semibold shadow-xs transition-all hover:cursor-pointer hover:shadow-sm active:scale-[0.97] disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3.5 sm:text-sm"
          >
            {inStock ? (
              <>
                <Plus className="size-3.5 stroke-[2.5] sm:size-4" />
                Add
              </>
            ) : (
              "Sold out"
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}