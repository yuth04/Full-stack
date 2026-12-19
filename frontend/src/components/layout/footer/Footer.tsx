"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaXTwitter,
} from "react-icons/fa6";
import { Zap } from "lucide-react";

const COPYRIGHT_YEAR = new Date().getFullYear();

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  } ,
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  }as const,
};

const socialLinks = [
  {
    name: "Facebook",
    icon: FaFacebook,
    href: "#",
    hoverColor: "hover:text-blue-600",
  },
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "#",
    hoverColor: "hover:text-pink-500",
  },
  {
    name: "YouTube",
    icon: FaYoutube,
    href: "#",
    hoverColor: "hover:text-red-600",
  },
  {
    name: "X (Twitter)",
    icon: FaXTwitter,
    href: "#",
    hoverColor: "hover:text-foreground",
  },
];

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
    { label: "Contact", href: "/contact" },
    { label: "Shipping", href: "/shipping" },
    { label: "Returns", href: "/returns" },
    { label: "Track Order", href: "/track" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-background pt-16 pb-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="container mx-auto mb-12 grid grid-cols-1 gap-10 px-4 sm:grid-cols-2 md:grid-cols-4"
      >
        {/* Brand */}
        <motion.div variants={itemVariants} className="space-y-5">
          <Link href="/" className="group inline-flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105">
              <Zap className="size-4" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Technova
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Better Tech. Brighter Tomorrow. Discover the latest gadgets and
            premium electronics.
          </p>

          <div className="flex items-center gap-2.5">
            {socialLinks.map((social) => (
              <motion.div
                key={social.name}
                whileHover={{ scale: 1.12, y: -2 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}
              >
                <Link
                  href={social.href}
                  aria-label={social.name}
                  className={`flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors ${social.hoverColor}`}
                >
                  <social.icon className="size-4" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Links */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">
            Quick Links
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.quickLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Categories */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">
            Categories
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.categories.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Customer Service */}
        <motion.div variants={itemVariants}>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">
            Customer Service
          </h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {footerLinks.customerService.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>

      {/* Bottom Footer */}
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 border-t border-border px-4 pt-8 text-xs text-muted-foreground md:flex-row">
        <p>© {COPYRIGHT_YEAR} TechNova. All rights reserved.</p>

        <div className="flex gap-6">
          <Link
            href="/privacy"
            className="transition-colors hover:text-primary"
          >
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-primary">
            Terms &amp; Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
