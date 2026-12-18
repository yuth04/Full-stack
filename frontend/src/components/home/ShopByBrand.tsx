"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, PackageX } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

import { useBrands } from "@/features/catalog/hooks/useBrands";
import { SafeImage } from "@/features/catalog/components/SafeImage";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  } as const,
};

const ITEM_CLASS =
  "basis-1/3 pl-3 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6 shrink-0";

export function ShopByBrand() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: false,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const { data: brands, isLoading, isError, refetch } = useBrands();

  // Safely normalize to array in case the hook returns an envelope
  const brandList = Array.isArray(brands) ? brands : [];

  useEffect(() => {
    if (!emblaApi) return;

    const update = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    update();
    emblaApi.on("select", update);
    emblaApi.on("resize", update);
    emblaApi.on("reInit", update);

    return () => {
      emblaApi.off("select", update);
      emblaApi.off("resize", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi]);

  // Re-init carousel when brands load
  useEffect(() => {
    if (emblaApi && brandList.length) emblaApi.reInit();
  }, [emblaApi, brandList.length]);

  const headerArrows =
    !isLoading && !isError && brandList.length ? (
      <div className="mr-2 flex items-center gap-1.5">
        <button
          onClick={() => emblaApi?.scrollPrev()}
          disabled={!canScrollPrev}
          aria-label="Previous brands"
          className="flex size-8 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-all hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          onClick={() => emblaApi?.scrollNext()}
          disabled={!canScrollNext}
          aria-label="Next brands"
          className="flex size-8 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-all hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    ) : null;

  return (
    <section className="py-10">
      <SectionHeader
        title="Shop by Brand"
        subtitle="Explore our popular brands."
        link="/brands"
        action={headerArrows}
      />

      {/* Loading */}
      {isLoading && (
        <div className="-ml-3 flex overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={ITEM_CLASS}>
              <div className="min-h-36 animate-pulse rounded-2xl border border-border/60 bg-muted/50" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 text-center">
          <PackageX className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Couldn't load brands.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && brandList.length === 0 && (
        <div className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          No brands available yet.
        </div>
      )}

      {/* Data */}
      {!isLoading && !isError && brandList.length > 0 && (
        <div ref={emblaRef} className="overflow-hidden">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="-ml-3 flex"
          >
            {brandList.map((brand) => (
              <div key={brand.id} className={ITEM_CLASS}>
                <motion.div variants={itemVariants}>
                  <Link
                    href={`/products?brand=${brand.slug}`}
                    aria-label={`Shop ${brand.name}`}
                    className="group relative flex min-h-36 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-card p-5 text-center transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 15,
                      }}
                      className="relative mb-3 flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-muted transition-colors duration-300 group-hover:bg-primary/10"
                    >
                      <SafeImage
                        src={brand.logoUrl ?? null}
                        alt={brand.name}
                        fallbackText={brand.name}
                        fill
                        className="object-contain p-2"
                        sizes="56px"
                      />
                    </motion.div>

                    <span className="text-sm font-semibold tracking-tight group-hover:text-primary">
                      {brand.name}
                    </span>
                  </Link>
                </motion.div>
              </div>
            ))}
          </motion.div>
        </div>
      )}
    </section>
  );
}
