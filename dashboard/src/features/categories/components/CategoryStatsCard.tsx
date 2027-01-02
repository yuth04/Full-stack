"use client";

import { Package, Tags } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { Category } from "../types/category.type";

interface CategoryStatsCardsProps {
  totalCategories: number;
  categories: Category[];
}

export function CategoryStatsCards({
  totalCategories,
  categories,
}: CategoryStatsCardsProps) {
  const activeCount = categories.filter((category) => category.isActive).length;

  const productCount = categories.reduce(
    (total, category) => total + (category.products?.length ?? 0),
    0,
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Total categories</CardTitle>
          <Tags className="size-4 text-muted-foreground" />
        </CardHeader>

        <CardContent>
          <div className="text-2xl font-bold">{totalCategories}</div>

          <CardDescription>Matching your current search</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Active on this page</CardTitle>
          <Tags className="size-4 text-muted-foreground" />
        </CardHeader>

        <CardContent>
          <div className="text-2xl font-bold">{activeCount}</div>

          <CardDescription>Active in the current results</CardDescription>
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
            Products associated with these categories
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
