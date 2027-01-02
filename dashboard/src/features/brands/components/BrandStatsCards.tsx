"use client";

import { BadgeCheck, Package } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { Brand } from "../types/brand";

interface BrandStatsCardsProps {
  totalBrands: number;
  brands: Brand[];
}

export function BrandStatsCards({
  totalBrands,
  brands,
}: BrandStatsCardsProps) {
  const activeCount = brands.filter((brand) => brand.isActive).length;

  const productCount = brands.reduce(
    (total, brand) => total + (brand.products?.length ?? 0),
    0,
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Total brands</CardTitle>
          <BadgeCheck className="size-4 text-muted-foreground" />
        </CardHeader>

        <CardContent>
          <div className="text-2xl font-bold">{totalBrands}</div>

          <CardDescription>Matching your current search</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Active on this page</CardTitle>
          <BadgeCheck className="size-4 text-muted-foreground" />
        </CardHeader>

        <CardContent>
          <div className="text-2xl font-bold">{activeCount}</div>

          <CardDescription>
            Active brands in the current results
          </CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Products on this page</CardTitle>
          <Package className="size-4 text-muted-foreground" />
        </CardHeader>

        <CardContent>
          <div className="text-2xl font-bold">{productCount}</div>

          <CardDescription>
            Products associated with these brands
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}