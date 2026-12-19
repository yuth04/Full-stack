"use client";

import { motion } from "framer-motion";
import { SectionHeader } from "@/components/home/SectionHeader";
import { ProductCard } from "@/features/shop/products/components/ProductCard";
import { ProductGridSkeleton } from "@/features/shop/products/components/ProductGridSkeleton";
import { useProducts } from "@/features/shop/products/hooks/useProducts";

export function BestDeals() {
  const { data, isPending, isError } = useProducts({
    page: 1,
    limit: 4,
    sort: "price_asc",
  });

  const products = data?.data ?? [];

  return (
    <section className="py-10">
      {/* Animated Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader
          title="Best Deals"
          subtitle="Top offers. Limited time only."
          link="/deals"
        />
      </motion.div>

      {/* Loading */}
      {isPending && (
        <div className="mt-6">
          <ProductGridSkeleton limit={4} />
        </div>
      )}

      {/* Error / Empty */}
      {!isPending && (isError || products.length === 0) && (
        <p className="mt-6 text-sm text-muted-foreground">
          No deals available right now.
        </p>
      )}

      {/* Product Grid */}
      {!isPending && !isError && products.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              badge={index === 0 ? "Best Deal" : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}
