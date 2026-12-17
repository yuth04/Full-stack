"use client"; // Required for framer-motion

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaXTwitter,
} from "react-icons/fa6";
import { Laptop } from "lucide-react";

const COPYRIGHT_YEAR = 2026;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

const footerLinks = {
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  categories: [
    { label: "iPhone", href: "/phones" },
    { label: "Samsung", href: "/samsung" },
    { label: "Google Pixel", href: "/google" },
    { label: "Accessories", href: "/accessories" },
  ],
  customerService: [
    { label: "Help Center", href: "/help" },
    { label: "Shipping", href: "/shipping" },
    { label: "Returns", href: "/returns" },
    { label: "Track Order", href: "/track" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t bg-white pt-16 pb-8 dark:bg-gray-950">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="container mx-auto mb-12 grid grid-cols-1 gap-10 px-4 sm:grid-cols-2 md:grid-cols-4"
      >
        {/* Brand */}
        <motion.div variants={itemVariants} className="space-y-5">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-transform group-hover:scale-105">
              <Laptop className="size-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">TechNova</span>
          </Link>

          <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
            Better Tech. Brighter Tomorrow. Discover the latest gadgets and
            premium electronics.
          </p>

          <div className="flex items-center gap-3">
            {[
              { icon: FaFacebook, href: "#", color: "hover:text-blue-600" },
              { icon: FaInstagram, href: "#", color: "hover:text-pink-500" },
              { icon: FaYoutube, href: "#", color: "hover:text-red-600" },
              { icon: FaXTwitter, href: "#", color: "hover:text-foreground" },
            ].map((social, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.15, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Link
                  href={social.href}
                  aria-label="Social link"
                  className={`flex size-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors dark:bg-gray-900 dark:text-gray-400 ${social.color}`}
                >
                  <social.icon className="size-4" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Links */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            Quick Links
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.quickLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-transform duration-300 hover:translate-x-1 hover:text-blue-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Categories */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            Categories
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.categories.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-transform duration-300 hover:translate-x-1 hover:text-blue-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Customer Service */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            Customer Service
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.customerService.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-transform duration-300 hover:translate-x-1 hover:text-blue-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>

      {/* Bottom Footer */}
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 border-t px-4 pt-8 text-xs text-muted-foreground md:flex-row">
        <p>© {COPYRIGHT_YEAR} TechNova. All rights reserved.</p>

        <div className="flex gap-6">
          <Link
            href="/privacy"
            className="transition-colors hover:text-blue-600"
          >
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-blue-600">
            Terms & Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
