import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

import { categoryService } from "@/features/catalog/services/category.service";
import { SafeImage } from "@/features/catalog/components/SafeImage";
import { CategoryProducts } from "@/features/catalog/components/CategoryProducts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CategoryMotionItem, CategoryPageMotion } from "@/components/motion/CategoryPageMotion";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getCategoryBySlug = cache(async (slug: string) => {
  const categories = await categoryService.list();
  return categories.find((c) => c.slug === slug) ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  return {
    title: category.name,
    description: category.description ?? `Shop ${category.name}`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [category] = await Promise.all([
    getCategoryBySlug(slug),
    delay(1000),
  ]);

  if (!category) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
      <CategoryPageMotion>
        {/* Top Action */}
        <CategoryMotionItem>
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/products" />}
              className="h-8 gap-1.5 text-muted-foreground"
            >
              <ArrowLeft className="size-3.5" />
              All Products
            </Button>
          </div>
        </CategoryMotionItem>

        {/* Category Hero Card */}
        <CategoryMotionItem>
          <Card className="overflow-hidden border-border/60 bg-gradient-to-br from-card via-card to-muted/40 shadow-xs">
            <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border bg-muted shadow-xs sm:size-24">
                <SafeImage
                  src={category.imageUrl}
                  alt={category.name}
                  fallbackText={category.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 80px, 96px"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="secondary" className="gap-1 font-medium">
                    <Layers className="size-3" />
                    Category
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {category.name}
                </h1>

                {category.description && (
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {category.description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </CategoryMotionItem>

        <CategoryMotionItem>
          <Separator />
        </CategoryMotionItem>

        {/* Filtered Product Grid */}
        <CategoryMotionItem>
          <section aria-label={`${category.name} products`}>
            <CategoryProducts categoryId={category.id} />
          </section>
        </CategoryMotionItem>
      </CategoryPageMotion>
    </main>
  );
}