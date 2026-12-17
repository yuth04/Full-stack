"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "../store/cart.store";
import { toast } from "@/components/ui/toast";
import type { CartItem } from "../types/cart.types";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function CartItemRow({
  item,
  index = 0,
}: {
  item: CartItem;
  index?: number;
}) {
  const { updateQuantity, removeItem } = useCartStore();

  const lineTotal = Number(item.product.price) * item.quantity;

  const handleRemove = () => {
    removeItem(item.product.id, item.selectedColor);

    toast.add({
      title: "Removed from cart",
      description: `${item.product.name} was removed.`,
      type: "info",
    });
  };

  const handleDecrease = () => {
    updateQuantity(item.product.id, item.quantity - 1, item.selectedColor);

    if (item.quantity === 1) {
      toast.add({
        title: "Removed from cart",
        description: `${item.product.name} was removed.`,
        type: "info",
      });
    }
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16, transition: { duration: 0.18, ease: EASE_60FPS } }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.2),
        ease: EASE_60FPS,
      }}
      className="group flex gap-4 rounded-2xl border border-border/70 bg-card p-4 transition-[border-color,box-shadow] duration-200 hover:border-primary/30 hover:shadow-xs will-change-transform sm:gap-5 sm:p-5"
    >
      {/* Image */}
      <Link
        href={`/products/${item.product.slug}`}
        className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted/60 sm:size-24"
      >
        {item.product.imageUrl ? (
          <Image
            src={item.product.imageUrl}
            alt={item.product.name}
            fill
            sizes="96px"
            className="object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
            No image
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {item.product.brand?.name ?? "Unbranded"}
            </span>

            <Link
              href={`/products/${item.product.slug}`}
              className="mt-0.5 block truncate text-sm font-semibold transition-colors duration-150 hover:text-primary sm:text-base"
            >
              {item.product.name}
            </Link>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {item.selectedColor && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5">
                  <span className="size-2 rounded-full bg-primary/60" />
                  {item.selectedColor}
                </span>
              )}

              <span className="tabular-nums">
                {currencyFormatter.format(Number(item.product.price))} each
              </span>
            </div>
          </div>

          <motion.div whileTap={{ scale: 0.9 }} className="will-change-transform">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleRemove}
              aria-label={`Remove ${item.product.name}`}
              className="size-8 shrink-0 rounded-full text-muted-foreground transition-colors duration-150 hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </motion.div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {/* Quantity stepper */}
          <div className="flex items-center rounded-full border bg-background">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={handleDecrease}
              className="flex size-8 items-center justify-center rounded-l-full transition-colors duration-150 hover:bg-muted"
              aria-label="Decrease quantity"
            >
              <Minus className="size-3.5" />
            </motion.button>

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={item.quantity}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.14, ease: EASE_60FPS }}
                className="w-8 text-center text-sm font-semibold tabular-nums"
              >
                {item.quantity}
              </motion.span>
            </AnimatePresence>

            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() =>
                updateQuantity(
                  item.product.id,
                  item.quantity + 1,
                  item.selectedColor,
                )
              }
              className="flex size-8 items-center justify-center rounded-r-full transition-colors duration-150 hover:bg-muted"
              aria-label="Increase quantity"
            >
              <Plus className="size-3.5" />
            </motion.button>
          </div>

          {/* Line total */}
          <span className="text-base font-bold tabular-nums sm:text-lg">
            {currencyFormatter.format(lineTotal)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}