"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { Product } from "../types/product.types";
import { WishlistButton } from "../../../wishlist/components/WishlistButton";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  index?: number;
  badge?: string;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function ProductCard({
  product,
  priority = false,
  index = 0,
  badge,
}: ProductCardProps) {
  if (!product.slug) return null;

  const productUrl = `/products/${product.slug}`;
  const hasImage = Boolean(product.imageUrl);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.03, 0.18),
        ease: EASE_60FPS,
      }}
      whileHover={{
        y: -4,
        transition: { duration: 0.18, ease: EASE_60FPS },
      }}
      className="group relative flex h-full w-full flex-col rounded-2xl border border-border/70 bg-card p-3 transition-[border-color,box-shadow] duration-150 hover:shadow-md will-change-transform sm:p-4"
    >
      {/* Image + Wishlist */}
      <div className="relative">
        <Link
          href={productUrl}
          className="relative mb-4 block aspect-square w-full overflow-hidden rounded-xl bg-muted/60"
        >
          {hasImage ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className="object-contain p-3 transition-transform duration-300 ease-out group-hover:scale-105 will-change-transform"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No image available
            </div>
          )}
        </Link>

        {badge && (
          <Badge className="pointer-events-none bg-red-500 text-white font-semibold absolute left-3 top-3 z-10 rounded-full">
            {badge}
          </Badge>
        )}

        {/* Keep positioning on the outer wrapper relative to the image container */}
        <motion.div
          whileTap={{ scale: 0.88 }}
          transition={{ duration: 0.14, ease: EASE_60FPS }}
          className="absolute right-3 top-3 z-10 will-change-transform"
        >
          <WishlistButton
            product={product}
            className="size-9 rounded-full bg-background/90 shadow-xs hover:text-red-600"
          />
        </motion.div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-muted-foreground">
            {product.brand?.name ?? "Unbranded"}
          </span>

          {product.category && (
            <Badge
              variant="secondary"
              className="max-w-[50%] truncate rounded-full text-[10px]"
            >
              {product.category.name}
            </Badge>
          )}
        </div>

        <Link href={productUrl}>
          <h3 className="line-clamp-2 min-h-12 font-semibold leading-6 transition-colors duration-150 group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {product.description}
          </p>
        )}

        {/* Footer: Price + View Action */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <span className="text-base font-bold tabular-nums sm:text-lg">
            {currencyFormatter.format(Number(product.price))}
          </span>

          <motion.div
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.14, ease: EASE_60FPS }}
            className="will-change-transform"
          >
            <Link
              href={productUrl}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/90 transition-colors hover:bg-muted sm:size-10"
              aria-label={`View ${product.name}`}
            >
              <ShoppingBag className="size-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </motion.article>
  );
}
