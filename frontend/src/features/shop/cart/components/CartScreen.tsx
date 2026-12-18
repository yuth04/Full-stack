"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  RotateCcw,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCartStore } from "../store/cart.store";
import { CartItemRow } from "./CartItemRow";
import { toast } from "@/components/ui/toast";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const FREE_SHIPPING_THRESHOLD = 100;
const SHIPPING_FLAT_RATE = 9.99;
const TAX_RATE = 0.08; // 8%
const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function CartScreen() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const summary = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0,
    );

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    const shipping =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_FLAT_RATE;

    const tax = subtotal * TAX_RATE;

    const total = subtotal + shipping + tax;

    const amountToFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - subtotal,
    );

    const freeShippingRatio = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

    return {
      subtotal,
      totalItems,
      shipping,
      tax,
      total,
      amountToFreeShipping,
      freeShippingRatio,
    };
  }, [items]);

  const handleClearCart = () => {
    clearCart();

    toast.add({
      title: "Cart cleared",
      description: "All items were removed from your cart.",
      type: "info",
    });
  };

  // Empty state
  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_60FPS }}
        className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-20 text-center will-change-transform"
      >
        <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-8 text-muted-foreground" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Your cart is empty
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Looks like you haven&apos;t added anything yet. Explore our products
          and find something you love.
        </p>

        <motion.div whileTap={{ scale: 0.97 }} className="mt-8">
          <Link
            href="/products"
            className={buttonVariants({
              size: "lg",
              className: "h-11 rounded-full px-8 text-sm font-medium",
            })}
          >
            <ArrowLeft className="mr-2 size-4" />
            Continue Shopping
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-10 lg:pb-12">
      {/* Top bar */}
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
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {summary.totalItems} {summary.totalItems === 1 ? "item" : "items"}{" "}
            in your cart
          </p>
        </div>

        <motion.div
          whileTap={{ scale: 0.96 }}
          className="will-change-transform"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearCart}
            className="rounded-full text-muted-foreground transition-colors duration-150 hover:border-destructive/30 hover:text-destructive"
          >
            <Trash2 className="mr-1.5 size-3.5" />
            Clear cart
          </Button>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Cart items */}
        <div className="space-y-4 lg:col-span-8">
          {/* Free shipping progress (GPU scaleX) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.04, ease: EASE_60FPS }}
            className="rounded-2xl border border-border/70 bg-muted/40 p-4 will-change-transform"
          >
            {summary.amountToFreeShipping > 0 ? (
              <p className="text-sm">
                Add{" "}
                <span className="font-semibold text-primary tabular-nums">
                  {currencyFormatter.format(summary.amountToFreeShipping)}
                </span>{" "}
                more to unlock{" "}
                <span className="font-semibold">free shipping</span>.
              </p>
            ) : (
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                You&apos;ve unlocked free shipping!
              </p>
            )}

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={false}
                animate={{ scaleX: summary.freeShippingRatio }}
                transition={{ duration: 0.35, ease: EASE_60FPS }}
                style={{ originX: 0 }}
                className="h-full w-full rounded-full bg-primary will-change-transform"
              />
            </div>
          </motion.div>

          {/* Items with smooth exit & reflow */}
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item, idx) => (
              <CartItemRow
                key={`${item.product.id}-${item.selectedColor ?? "default"}`}
                item={item}
                index={idx}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Right: Order Summary */}
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08, ease: EASE_60FPS }}
          className="will-change-transform lg:col-span-4"
        >
          <div className="sticky top-24 rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
            <h2 className="text-lg font-semibold">Order Summary</h2>

            <dl className="mt-5 space-y-3 text-sm tabular-nums">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-medium">
                  {currencyFormatter.format(summary.subtotal)}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="font-medium">
                  {summary.shipping === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Free
                    </span>
                  ) : (
                    currencyFormatter.format(summary.shipping)
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  Estimated tax ({(TAX_RATE * 100).toFixed(0)}%)
                </dt>
                <dd className="font-medium">
                  {currencyFormatter.format(summary.tax)}
                </dd>
              </div>

              <div className="my-3 border-t" />

              <div className="flex items-center justify-between text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="text-2xl font-bold">
                  {currencyFormatter.format(summary.total)}
                </dd>
              </div>
            </dl>

            <motion.div
              whileTap={{ scale: 0.98 }}
              className="mt-6 will-change-transform"
            >
              <Link
                href="/checkout"
                className={buttonVariants({
                  className: "h-12 w-full rounded-full text-base",
                })}
              >
                Proceed to Checkout
              </Link>
            </motion.div>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Taxes and shipping calculated at checkout.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t pt-5 text-center text-[11px] text-muted-foreground">
              <div className="flex flex-col items-center gap-1">
                <Truck className="size-4 text-primary" />
                Free Shipping
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="size-4 text-primary" />
                Secure Payment
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="size-4 text-primary" />
                30-Day Returns
              </div>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
