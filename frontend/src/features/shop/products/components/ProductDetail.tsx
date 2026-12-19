"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Share2,
  Star,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "./ProductGridSkeleton";
import type { Product } from "../types/product.types";
import { useSimilarProducts } from "../hooks/useProducts";
import { useCartStore } from "@/features/shop/cart/store/cart.store";
import { toast } from "@/components/ui/toast";
import { WishlistButton } from "../../../wishlist/components/WishlistButton";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const DEFAULT_COLORS = [
  { name: "Titanium Blue", class: "bg-blue-900" },
  { name: "Black", class: "bg-zinc-800" },
  { name: "Silver", class: "bg-slate-400" },
  { name: "Gray", class: "bg-slate-500" },
];

export function ProductDetail({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeColor, setActiveColor] = useState(0);

  const addItem = useCartStore((state) => state.addItem);

  const { data: similarData, isPending: isSimilarPending } = useSimilarProducts(
    product.category?.slug,
  );

  const similarProducts =
    similarData?.data?.filter((p) => p.id !== product.id).slice(0, 4) ?? [];

  const images = product.imageUrl
    ? [product.imageUrl, product.imageUrl, product.imageUrl, product.imageUrl]
    : [];

  const specsHighlight = [
    product.brand?.name ? "Pro" : '6.3"',
    "256GB",
    product.brand?.name ?? "A18 Pro",
    "5G",
  ];
  const specLabels = ["Display", "Storage", "Pro Chip", "5G Ready"];

  const numericPrice = Number(product.price);
  const formattedPrice = Number.isFinite(numericPrice)
    ? currencyFormatter.format(numericPrice)
    : currencyFormatter.format(0);

  const selectedColor = DEFAULT_COLORS[activeColor] ?? DEFAULT_COLORS[0];

  const handleAddToCart = () => {
    addItem(product, quantity, selectedColor.name);

    toast.add({
      title: "Added to cart",
      description: `${product.name} (${quantity})`,
      type: "success",
    });
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
        toast.add({ title: "Link copied", type: "success" });
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const quantityAndCart = (
    <div className="flex w-full items-center gap-3">
      <div className="flex h-12 shrink-0 items-center gap-4 rounded-full border px-4">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="p-1 hover:text-primary"
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-5 text-center text-sm font-semibold">
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => setQuantity((q) => q + 1)}
          className="p-1 hover:text-primary"
          aria-label="Increase quantity"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <Button
        type="button"
        onClick={handleAddToCart}
        className="h-12 flex-1 rounded-full text-base"
      >
        <ShoppingBag className="mr-2 h-4 w-4" />
        Add to Cart
      </Button>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4 pb-36 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/products"
          className="inline-flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted"
          aria-label="Back to shop"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>

        <div className="flex items-center gap-2">
          <WishlistButton
            product={product}
            variant="ghost"
            className="size-9 rounded-full"
          />
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted"
            aria-label="Share"
          >
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="flex gap-3 lg:sticky lg:top-24 lg:self-start">
          <div className="flex w-16 flex-col gap-2">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImage(i)}
                className={`relative aspect-square w-full overflow-hidden rounded-xl border bg-muted transition-all ${
                  activeImage === i
                    ? "border-transparent ring-2 ring-primary"
                    : "border-border opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} thumbnail ${i + 1}`}
                  fill
                  sizes="64px"
                  className="object-contain p-1"
                />
              </button>
            ))}
          </div>

          <motion.div
            key={activeImage}
            initial={{ opacity: 0.6, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="relative aspect-square flex-1 overflow-hidden rounded-2xl bg-muted"
          >
            {images[activeImage] ? (
              <Image
                src={images[activeImage]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6 lg:p-10"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No image available
              </div>
            )}
          </motion.div>
        </div>

        <div className="flex flex-col">
          <div>
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {product.category?.name ?? "256GB"} ·{" "}
              {product.brand?.name ?? "Titanium Blue"}
            </p>

            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <span className="font-medium">4.8</span>
              <span className="text-muted-foreground">(2.5k reviews)</span>
            </div>
          </div>

          <p className="mt-4 text-2xl font-bold lg:text-3xl">
            {formattedPrice}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {product.description || "No description available."}
          </p>

          <div className="mt-6 grid grid-cols-4 gap-2">
            {specsHighlight.map((spec, i) => (
              <div
                key={specLabels[i]}
                className="rounded-xl bg-muted/60 px-2 py-3 text-center"
              >
                <p className="text-sm font-bold">{spec}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {specLabels[i]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="mb-2.5 text-xs font-medium text-muted-foreground">
              Color:{" "}
              <span className="text-foreground">{selectedColor.name}</span>
            </p>
            <div className="flex gap-3">
              {DEFAULT_COLORS.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setActiveColor(i)}
                  aria-label={c.name}
                  aria-pressed={activeColor === i}
                  className={`size-8 rounded-full ${c.class} transition-transform ${
                    activeColor === i
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "hover:scale-105"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 ">
            <p className="mb-2.5 text-xs font-medium text-muted-foreground">
              Quantity
            </p>
            {quantityAndCart}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 border-t pt-5 text-[11px] text-muted-foreground lg:mt-8 lg:text-xs">
            <div className="flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-primary" />
              Free Shipping
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />2 Year Warranty
            </div>
            <div className="flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4 text-primary" />
              30-Day Returns
            </div>
          </div>
        </div>
      </div>

      {product.category && (
        <section className="mt-12 border-t pt-8 lg:mt-16 lg:pt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight lg:text-2xl">
                Similar Products
              </h2>
              <p className="mt-1 text-xs text-muted-foreground lg:text-sm">
                More from {product.category.name}
              </p>
            </div>

            <Link
              href={`/products?category=${product.category.slug}`}
              className="group inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary hover:underline lg:text-sm"
            >
              View All
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 lg:size-4" />
            </Link>
          </div>

          {isSimilarPending ? (
            <ProductGridSkeleton limit={4} />
          ) : similarProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No similar products found.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {similarProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
