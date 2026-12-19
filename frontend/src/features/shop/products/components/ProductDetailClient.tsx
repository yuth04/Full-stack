"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductDetail } from "./ProductDetail";
import { ProductErrorState } from "./ProductErrorState";
import { useProduct } from "../hooks/useProducts";
import { Skeleton } from "@/components/ui/skeleton";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;
const THUMB_SKELETONS = [0, 1, 2, 3] as const;

export function ProductDetailClient({ slug }: { slug: string }) {
  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useProduct(slug);

  const errorMessage =
    (
      error as {
        response?: { data?: { message?: string } };
        message?: string;
      } | null
    )?.response?.data?.message ?? error?.message;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isPending ? (
        <motion.div
          key={`loading-${slug}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: EASE_60FPS }}
          className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-10 lg:pb-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Gallery Skeleton */}
            <div className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-3xl" />
              <div className="grid grid-cols-4 gap-2.5">
                {THUMB_SKELETONS.map((i) => (
                  <Skeleton key={i} className="aspect-square rounded-xl" />
                ))}
              </div>
            </div>

            {/* Info Skeleton */}
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-9 w-4/5 rounded-lg" />
              <Skeleton className="h-8 w-32 rounded-lg" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <div className="flex gap-3 pt-4">
                <Skeleton className="h-11 flex-1 rounded-full" />
                <Skeleton className="size-11 rounded-full" />
              </div>
            </div>
          </div>
        </motion.div>
      ) : isError || !product ? (
        <motion.div
          key={`error-${slug}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: EASE_60FPS }}
          className="mx-auto max-w-3xl px-4 py-16 will-change-transform"
        >
          <ProductErrorState
            message={errorMessage}
            onRetry={() => {
              void refetch();
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          key={product.id ?? slug}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_60FPS }}
          className="will-change-transform"
        >
          <ProductDetail product={product} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
