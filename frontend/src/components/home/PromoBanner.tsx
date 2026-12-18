"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: "spring", stiffness: 300, damping: 24 } 
  } as const,
};

export function PromoBanner() {
  return (
    <section className="py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6 }}
        className="relative isolate overflow-hidden rounded-3xl bg-slate-950 bg-cover bg-center px-6 py-12 text-white sm:px-10 md:px-14 md:py-16"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(2, 6, 23, 0.95) 0%, rgba(2, 6, 23, 0.75) 55%, rgba(2, 6, 23, 0.35) 100%), url('/products/promo_banner.jpg')",
        }}
      >
        {/* Background decorations (Animated gently) */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-blue-500/20 blur-3xl" 
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-indigo-500/20 blur-3xl" 
        />

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative z-10 grid items-center gap-10 md:grid-cols-2"
        >
          <div className="max-w-lg">
            <motion.div 
              variants={itemVariants}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-300"
            >
              LIMITED TIME OFFER
            </motion.div>

            <motion.h2 
              variants={itemVariants}
              className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            >
              Upgrade Your
              <span className="block bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
                Tech Lifestyle.
              </span>
            </motion.h2>

            <motion.p 
              variants={itemVariants}
              className="mt-5 max-w-md text-sm leading-7 text-slate-300 sm:text-base"
            >
              Discover incredible deals on selected smartphones and premium
              electronics. Your next upgrade starts here.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="mt-7 flex flex-wrap items-center gap-5"
            >
              <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/deals"
                  className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-white px-7 text-sm font-semibold text-slate-950 transition-all duration-300 hover:bg-blue-100 hover:shadow-lg hover:shadow-blue-500/20"
                >
                  Explore Deals
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>

              <div className="flex flex-col">
                <span className="text-2xl font-extrabold text-white">30%</span>
                <span className="text-xs text-slate-400">Maximum discount</span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}