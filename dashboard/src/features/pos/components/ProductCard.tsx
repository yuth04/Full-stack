"use client";

import * as React from "react";
import Image from "next/image";
import { Package, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { buildImageUrl } from "@/lib/image";
import type { PosCatalogItem } from "../types/pos";

interface ProductCardProps {
  variants: PosCatalogItem[];
  onAdd: (item: PosCatalogItem) => void;
}

export function ProductCard({ variants, onAdd }: ProductCardProps) {
  const [selectedId, setSelectedId] = React.useState(
    String(variants[0].variantId ?? "product"),
  );
  const resolvedSelectedId = variants.some(
    (variant) => String(variant.variantId ?? "product") === selectedId,
  )
    ? selectedId
    : String(variants[0].variantId ?? "product");
  const item = variants.find(
    (variant) => String(variant.variantId ?? "product") === resolvedSelectedId,
  ) ?? variants[0];
  const image = buildImageUrl(item.image);
  const hasVariants = variants[0].variantId !== null;

  return (
    <Card className="min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={item.productName}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="size-10 text-muted-foreground" />
          </div>
        )}
      </div>
      <CardHeader className="gap-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2">{item.productName}</CardTitle>
          <Badge variant={item.availableStock > 0 ? "secondary" : "destructive"}>
            {item.availableStock > 0
              ? `${item.availableStock} available`
              : "Out of stock"}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {item.category?.name ?? "Uncategorized"}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {hasVariants && (
          <Select
            value={resolvedSelectedId}
            onValueChange={(value) => setSelectedId(value ?? selectedId)}
          >
            <SelectTrigger className="w-full" aria-label={`Select ${item.productName} variant`}>
              <SelectValue placeholder="Select variant" />
            </SelectTrigger>
            <SelectContent>
              {variants.map((variant) => (
                <SelectItem key={variant.variantId} value={String(variant.variantId)}>
                  {variant.variantName} {variant.sku ? `· ${variant.sku}` : ""}
                  {" · "}
                  {variant.availableStock} available
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <div className="flex items-center justify-between gap-3">
          <div>
            {item.sku && (
              <p className="text-xs text-muted-foreground">SKU {item.sku}</p>
            )}
            <p className="font-semibold">{formatCurrency(item.price)}</p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={item.availableStock < 1}
            onClick={() => onAdd(item)}
          >
            <Plus className="mr-1 size-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
