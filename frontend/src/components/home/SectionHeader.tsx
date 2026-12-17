"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  link: string;
  action?: ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  link,
  action,
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex items-start justify-between mb-6 gap-4"
    >
      {/* Left: Title & Subtitle */}
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>

      {/* Right: View All on top, arrows below */}
      <div className="flex flex-col items-end gap-4">
        <Link
          href={link}
          className="group flex items-center text-sm font-medium text-gray-600 dark:text-gray-300 hover:underline whitespace-nowrap"
        >
          View All
          <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        {action}
      </div>
    </motion.div>
  );
}
