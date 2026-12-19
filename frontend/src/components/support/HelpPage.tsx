"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw,
  ShieldCheck,
  User,
  ArrowRight,
  ChevronRight,
  LifeBuoy,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LiveChatWidget } from "./LiveChatWidget";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASE_60FPS },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.06 },
  },
};

const HELP_CATEGORIES = [
  {
    icon: Truck,
    title: "Shipping & Delivery",
    description: "Track orders, shipping rates, delivery times & carriers",
    articles: 14,
    href: "#all-faqs",
  },
  {
    icon: RotateCcw,
    title: "Returns & Refunds",
    description: "Return policies, initiating a return, refund statuses",
    articles: 12,
    href: "#all-faqs",
  },
  {
    icon: CreditCard,
    title: "Payments & Orders",
    description: "Payment methods, invoices, order cancellation & changes",
    articles: 9,
    href: "#all-faqs",
  },
  {
    icon: User,
    title: "Account & Security",
    description: "Password reset, user profile, account settings, 2FA",
    articles: 8,
    href: "/profile",
  },
  {
    icon: ShieldCheck,
    title: "Warranty & Repairs",
    description: "Manufacturer warranties, repair requests, TechNova Care+",
    articles: 11,
    href: "#all-faqs",
  },
  {
    icon: ShoppingBag,
    title: "Product Support",
    description: "Device setup, compatibility guides, troubleshooting",
    articles: 15,
    href: "/products",
  },
];

const FAQS = [
  {
    question: "How do I track my order status?",
    answer:
      "Once your order ships, you'll receive a confirmation email with a tracking link. You can also view live tracking by signing in to your account, going to 'Orders', and selecting your recent purchase.",
  },
  {
    question: "What is your return policy?",
    answer:
      "We offer a 30-day hassle-free return window for most electronics and accessories in original, undamaged condition with original packaging. Returns are free, and refunds are typically processed within 3-5 business days upon receiving the item.",
  },
  {
    question: "Do you ship internationally?",
    answer:
      "Yes! TechNova currently ships to over 40 countries worldwide. International shipping rates and estimated delivery times are calculated automatically at checkout based on your delivery address.",
  },
  {
    question: "Does my purchase include a warranty?",
    answer:
      "Every brand-new device comes with a standard 1-year manufacturer warranty. Select premium items include a complimentary 2-year extended warranty. You can also purchase TechNova Care+ accidental protection at checkout.",
  },
  {
    question: "Can I cancel or change an order after placing it?",
    answer:
      "Orders can be canceled or updated within 45 minutes of placement directly from your account page. After 45 minutes, processing begins in our warehouse, but you can easily request a return once it arrives.",
  },
];

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(
    () =>
      query
        ? HELP_CATEGORIES.filter(
            (cat) =>
              cat.title.toLowerCase().includes(query) ||
              cat.description.toLowerCase().includes(query),
          )
        : HELP_CATEGORIES,
    [query],
  );

  const filteredFaqs = useMemo(
    () =>
      query
        ? FAQS.filter(
            (faq) =>
              faq.question.toLowerCase().includes(query) ||
              faq.answer.toLowerCase().includes(query),
          )
        : FAQS,
    [query],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:pb-16">
      {/* Header & Search Hero */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mb-12 text-center"
      >
        <motion.div
          variants={fadeUp}
          whileHover={{ scale: 1.06, rotate: 4 }}
          transition={{ duration: 0.2, ease: EASE_60FPS }}
          className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-muted text-foreground"
        >
          <LifeBuoy className="size-6" />
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          How can we help you today?
        </motion.h1>

        <motion.p variants={fadeUp} className="mt-2 text-muted-foreground">
          Search our knowledge base or explore help categories below.
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="relative mx-auto mt-6 max-w-xl"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search articles, topics, keywords..."
            className="h-12 rounded-2xl border-muted-foreground/20 pl-12 pr-4 text-base shadow-sm focus-visible:ring-2"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </motion.div>
      </motion.div>

      {/* Topics / Categories Grid */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.14, ease: EASE_60FPS }}
        className="mb-12"
      >
        <h2 className="mb-6 text-xl font-semibold tracking-tight">
          Browse Topics
        </h2>

        <AnimatePresence mode="popLayout">
          {filteredCategories.length === 0 ? (
            <motion.p
              key="empty-topics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="text-sm text-muted-foreground"
            >
              No topics match &ldquo;{searchQuery}&rdquo;.
            </motion.p>
          ) : (
            <motion.div
              layout
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <motion.div
                      key={cat.title}
                      layout
                      initial={{ opacity: 0, scale: 0.96, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.24, ease: EASE_60FPS }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.985 }}
                    >
                      <Link href={cat.href} className="block h-full">
                        <Card className="group h-full transition-colors duration-200 hover:border-foreground/25 hover:shadow-md">
                          <CardHeader className="p-5 pb-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground transition-transform duration-200 group-hover:scale-105">
                              <Icon className="size-5" />
                            </div>
                          </CardHeader>
                          <CardContent className="p-5 pt-0">
                            <CardTitle className="flex items-center justify-between text-base font-semibold">
                              {cat.title}
                              <ChevronRight className="size-4 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                            </CardTitle>
                            <CardDescription className="mt-1.5 line-clamp-2 text-xs">
                              {cat.description}
                            </CardDescription>
                            <span className="mt-3.5 inline-block rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                              {cat.articles} articles
                            </span>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* FAQs Section */}
      <motion.div
        id="all-faqs"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.34, ease: EASE_60FPS }}
        className="mb-12 scroll-mt-24 border-t pt-10"
      >
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Quick answers to the questions we receive most often.
            </p>
          </div>
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0 rounded-xl",
            )}
          >
            Ask a question <ArrowRight className="ml-1.5 size-3.5" />
          </Link>
        </div>

        <AnimatePresence mode="wait">
          {filteredFaqs.length === 0 ? (
            <motion.p
              key="empty-faqs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="text-sm text-muted-foreground"
            >
              No FAQs match &ldquo;{searchQuery}&rdquo;. Try another keyword or
              contact our team below.
            </motion.p>
          ) : (
            <motion.div
              key="faq-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Accordion type="single" collapsible className="w-full space-y-3">
                {filteredFaqs.map((faq) => (
                  <AccordionItem
                    key={faq.question}
                    value={faq.question}
                    className="rounded-xl border bg-card px-5 py-0 transition-colors hover:bg-muted/30"
                  >
                    <AccordionTrigger className="py-4 text-sm font-semibold hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

    </div>
  );
}
