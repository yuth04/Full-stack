"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { useWishlistStore } from "../store/wishlist.store";
import { toast } from "@/components/ui/toast";
import { useCartStore } from "../../shop/cart/store/cart.store";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function WishlistScreen() {
  const items = useWishlistStore((state) => state.items);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);
  const addToCart = useCartStore((state) => state.addItem);

  const handleClear = () => {
    clearWishlist();
    toast.add({
      title: "Wishlist cleared",
      description: "All saved items were removed.",
      type: "info",
    });
  };

  const handleMoveAllToCart = () => {
    items.forEach((product) => addToCart(product, 1));
    clearWishlist();
    toast.add({
      title: "Moved to cart",
      description: `${items.length} ${items.length === 1 ? "item" : "items"} moved to your cart.`,
      type: "success",
    });
  };

  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_60FPS }}
        className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-20 text-center will-change-transform"
      >
        <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-muted">
          <Heart className="size-8 text-muted-foreground" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Your wishlist is empty
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Save your favorite products here to easily find them later.
        </p>

        <motion.div
          whileTap={{ scale: 0.97 }}
          className="mt-8 will-change-transform"
        >
          <Link
            href="/products"
            className={buttonVariants({
              size: "lg",
              className: "h-11 rounded-full px-8 text-sm font-medium",
            })}
          >
            <ArrowLeft className="mr-2 size-4" />
            Explore Products
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-10 lg:pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_60FPS }}
        className="mb-8 flex flex-wrap items-center justify-between gap-4 will-change-transform"
      >
        <div>
          <Link
            href="/products"
            className="mb-2 inline-flex items-center text-sm text-muted-foreground transition-colors duration-150 hover:text-primary"
          >
            <ArrowLeft className="mr-1.5 size-4" />
            Continue shopping
          </Link>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {items.length} {items.length === 1 ? "item" : "items"} saved
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.div
            whileTap={{ scale: 0.96 }}
            className="will-change-transform"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleMoveAllToCart}
              className="rounded-full transition-colors duration-150"
            >
              <ShoppingBag className="mr-1.5 size-3.5" />
              Move all to cart
            </Button>
          </motion.div>

          <motion.div
            whileTap={{ scale: 0.96 }}
            className="will-change-transform"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="rounded-full text-muted-foreground transition-colors duration-150 hover:border-destructive/30 hover:text-destructive"
            >
              <Trash2 className="mr-1.5 size-3.5" />
              Clear
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Product Grid with smooth removal & reflow */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((product, index) => (
            <motion.div
              key={product.id}
              layout="position"
              exit={{
                opacity: 0,
                scale: 0.94,
                transition: { duration: 0.18, ease: EASE_60FPS },
              }}
              className="will-change-transform"
            >
              <ProductCard product={product} index={index} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
