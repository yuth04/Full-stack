"use client";

import { motion } from "framer-motion";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { Footer } from "@/components/layout/footer/Footer";
import { FeatureBar } from "./FeatureBar";
import { PromoBanner } from "./PromoBanner";
import { ShopByBrand } from "./ShopByBrand";
import { BestDeals } from "./BestDeals";
import { Newsletter } from "./NewsLetter";
import { PopularSmartphones } from "./PopularProducts";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background pb-16">
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <section className="pt-6">
          <HeroCarousel />
        </section>

        <FeatureBar />

        <PopularSmartphones />

        <PromoBanner />

        <ShopByBrand />

        <BestDeals />

        <Newsletter />
      </motion.main>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Footer />
      </div>
    </div>
  );
}
