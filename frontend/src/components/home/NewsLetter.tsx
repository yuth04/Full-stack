"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  } as const,
};

export function Newsletter() {
  return (
    <section className="py-10">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        // Added bg-cover and bg-center
        className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0b1b3d] bg-cover bg-center p-8 text-white md:flex-row md:items-center md:p-12"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(2, 6, 23, 0.95) 0%, rgba(2, 6, 23, 0.75) 55%, rgba(2, 6, 23, 0.35) 100%), url('/products/iphone_banner.jpg')",
        }}
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="z-10 md:w-1/2"
        >
          <motion.h2
            variants={itemVariants}
            className="mb-3 text-2xl font-bold md:text-3xl"
          >
            Stay Connected
          </motion.h2>

          <motion.p variants={itemVariants} className="mb-6 text-gray-300">
            Get the latest updates, offers and new arrivals.
          </motion.p>

          <motion.form
            variants={itemVariants}
            className="flex max-w-sm rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur-sm"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              required
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-white outline-none placeholder:text-gray-400"
            />

            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                type="submit"
                className="shrink-0 px-4 rounded-full bg-blue-600 dark:text-white hover:bg-blue-700"
              >
                Subscribe
              </Button>
            </motion.div>
          </motion.form>
        </motion.div>

      </motion.div>
    </section>
  );
}
