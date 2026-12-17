"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  QrCode,
  Banknote,
  Plus,
  Trash2,
  Check,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { UserMobileTabs } from "../user/components/UserMobileTabs";

type DefaultMethod = "khqr" | "card" | "cod";

interface SavedCard {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  holderName: string;
}

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const DEFAULT_OPTIONS: {
  id: DefaultMethod;
  title: string;
  subtitle: string;
  icon: React.ElementType;
}[] = [
  {
    id: "khqr",
    title: "Bakong KHQR",
    subtitle: "Scan & pay via KHQR banking apps at checkout",
    icon: QrCode,
  },
  {
    id: "card",
    title: "Saved Card",
    subtitle: "Use your default debit or credit card",
    icon: CreditCard,
  },
  {
    id: "cod",
    title: "Cash on Delivery",
    subtitle: "Pay cash when your order is delivered",
    icon: Banknote,
  },
];

export default function UserPaymentPage() {
  const [defaultMethod, setDefaultMethod] =
    React.useState<DefaultMethod>("khqr");
  const [cards, setCards] = React.useState<SavedCard[]>([
    {
      id: "card-1",
      brand: "Visa",
      last4: "4242",
      expiry: "08/28",
      holderName: "NHEUNG PHEARAKYUTH",
    },
  ]);

  const [showAddCard, setShowAddCard] = React.useState(false);
  const [holderName, setHolderName] = React.useState("");
  const [cardNumber, setCardNumber] = React.useState("");
  const [expiry, setExpiry] = React.useState("");

  const handleSelectDefault = (method: DefaultMethod, title: string) => {
    setDefaultMethod(method);
    toast.add({
      title: "Default payment updated",
      description: `${title} is now selected by default.`,
      type: "success",
    });
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, "");
    if (!holderName.trim() || digits.length < 4 || expiry.trim().length < 4) {
      toast.add({
        title: "Invalid card info",
        description: "Enter cardholder name, card number, and expiry.",
        type: "error",
      });
      return;
    }

    const newCard: SavedCard = {
      id: `card-${Date.now()}`,
      brand: digits.startsWith("5") ? "Mastercard" : "Visa",
      last4: digits.slice(-4),
      expiry: expiry.trim(),
      holderName: holderName.trim().toUpperCase(),
    };

    setCards((prev) => [newCard, ...prev]);
    setHolderName("");
    setCardNumber("");
    setExpiry("");
    setShowAddCard(false);
    setDefaultMethod("card");

    toast.add({
      title: "Card saved",
      description: `${newCard.brand} ending in ${newCard.last4} added.`,
      type: "success",
    });
  };

  const handleRemoveCard = (id: string, last4: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    toast.add({
      title: "Card removed",
      description: `Card ending in ${last4} was removed.`,
      type: "info",
    });
  };

  return (
    <div>
      <UserMobileTabs />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_60FPS }}
        className="mb-6 flex items-center justify-between gap-4 will-change-transform"
      >
        <div>
          <Link
            href="/user"
            className="mb-1.5 inline-flex items-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="mr-1.5 size-3.5" />
            Back to account
          </Link>
          <h1 className="text-xl font-bold tracking-tight">Payment Methods</h1>
          <p className="text-xs text-muted-foreground">
            Manage your preferred checkout payment option and saved cards.
          </p>
        </div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.14, ease: EASE_60FPS }}
          className="will-change-transform"
        >
          <Button
            type="button"
            size="sm"
            onClick={() => setShowAddCard((prev) => !prev)}
            className="rounded-xl"
          >
            <motion.span
              animate={{ rotate: showAddCard ? 45 : 0 }}
              transition={{ duration: 0.18, ease: EASE_60FPS }}
              className="mr-1.5 inline-flex"
            >
              <Plus className="size-4" />
            </motion.span>
            {showAddCard ? "Close" : "Add card"}
          </Button>
        </motion.div>
      </motion.div>

      {/* Default Payment Preference */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05, ease: EASE_60FPS }}
        className="mb-6 rounded-2xl border bg-card p-5 will-change-transform"
      >
        <h2 className="mb-3 text-sm font-semibold">
          Preferred checkout method
        </h2>

        <div className="grid gap-3 sm:grid-cols-3">
          {DEFAULT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = defaultMethod === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                onClick={() => handleSelectDefault(opt.id, opt.title)}
                className={`relative flex flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-colors will-change-transform ${
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-background hover:bg-accent/50"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-payment-highlight"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-xl bg-primary/[0.03]"
                  />
                )}
                <div className="relative flex items-center justify-between gap-2">
                  <Icon
                    className={`size-4 transition-colors ${
                      active ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.18, ease: EASE_60FPS }}
                        className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                      >
                        <Check className="size-3 stroke-[3]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative mt-3">
                  <p className="text-sm font-semibold">{opt.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {opt.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* Optional Add Card Form */}
      <AnimatePresence initial={false}>
        {showAddCard && (
          <motion.form
            key="add-card-form"
            onSubmit={handleAddCard}
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_60FPS }}
            className="mb-6 overflow-hidden rounded-2xl border bg-card will-change-transform"
          >
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Add a new card</h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Encrypted
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="holder-name">Cardholder name</Label>
                  <Input
                    id="holder-name"
                    placeholder="Full name on card"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="card-expiry">Expiry (MM/YY)</Label>
                  <Input
                    id="card-expiry"
                    placeholder="12/28"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="h-10 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="card-num">Card number</Label>
                <Input
                  id="card-num"
                  placeholder="1234 5678 9012 3456"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="h-10 rounded-xl font-mono"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddCard(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <motion.div whileTap={{ scale: 0.96 }}>
                  <Button type="submit" size="sm" className="rounded-xl">
                    Save card
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Saved Cards List */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1, ease: EASE_60FPS }}
        className="rounded-2xl border bg-card p-5 will-change-transform"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Saved cards</h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {cards.length} {cards.length === 1 ? "card" : "cards"}
          </span>
        </div>

        {cards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: EASE_60FPS }}
            className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground"
          >
            No saved cards yet. Click &ldquo;Add card&rdquo; above to save one.
          </motion.div>
        ) : (
          <ul className="space-y-2.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {cards.map((card) => (
                <motion.li
                  key={card.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -12, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: EASE_60FPS }}
                  className="flex items-center justify-between gap-3 rounded-xl border bg-background p-3.5 will-change-transform"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg border bg-card text-primary">
                      <CreditCard className="size-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">
                          {card.brand} •••• {card.last4}
                        </p>
                        <AnimatePresence initial={false}>
                          {defaultMethod === "card" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.85 }}
                              transition={{ duration: 0.16, ease: EASE_60FPS }}
                            >
                              <Badge
                                variant="secondary"
                                className="h-4 rounded-full px-1.5 text-[10px]"
                              >
                                Default
                              </Badge>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {card.holderName} · Expires {card.expiry}
                      </p>
                    </div>
                  </div>

                  <motion.div whileTap={{ scale: 0.9 }}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveCard(card.id, card.last4)}
                      className="text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </motion.div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.section>
    </div>
  );
}
