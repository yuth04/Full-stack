"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Clock,
  Send,
  Building,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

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
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const CONTACT_METHODS = [
  {
    icon: Phone,
    title: "Call Us",
    detail: "+1 (800) 555-0199",
    subtext: "Toll-free, Mon-Fri 8am-8pm EST",
    action: "tel:+18005550199",
    actionLabel: "Call support",
  },
  {
    icon: Mail,
    title: "Email Support",
    detail: "support@technova.com",
    subtext: "Typical response within 2-4 hours",
    action: "mailto:support@technova.com",
    actionLabel: "Send an email",
  },
  {
    icon: MessageSquare,
    title: "Live Chat",
    detail: "Chat with a Support Agent",
    subtext: "Available 24/7 on our site",
    action: "#chat",
    actionLabel: "Start chat",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  orderNumber: "",
  topic: "",
  message: "",
};

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [topicError, setTopicError] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.topic) {
      setTopicError(true);
      toast.add({
        title: "Please select a topic",
        description: "Choose how we can help before sending your message.",
        type: "error",
      });
      return;
    }

    setTopicError(false);
    setIsSubmitting(true);

    timeoutRef.current = setTimeout(() => {
      setIsSubmitting(false);
      toast.add({
        title: "Message sent!",
        description:
          "We've received your request and will get back to you shortly.",
        type: "success",
      });
      setFormData(INITIAL_FORM);
    }, 1500);
  };

  const handleMethodClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    action: string,
  ) => {
    if (action === "#chat") {
      e.preventDefault();
      setFormData((prev) => ({
        ...prev,
        topic: prev.topic || "technical",
      }));
      setTopicError(false);
      messageInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      messageInputRef.current?.focus();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:pb-16">
      {/* Header */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mx-auto mb-10 max-w-2xl text-center"
      >
        <motion.h1
          variants={fadeUp}
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Get in touch
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-2 text-muted-foreground">
          Have a question or need assistance with an order? Reach out to our
          team, we are here to help.
        </motion.p>
      </motion.div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Direct Contact & Info */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-6 lg:col-span-5"
        >
          <div className="space-y-4">
            {CONTACT_METHODS.map((method) => {
              const Icon = method.icon;
              return (
                <motion.div
                  key={method.title}
                  variants={fadeUp}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.2, ease: EASE_60FPS }}
                >
                  <Card className="group overflow-hidden border-muted/60 transition-colors hover:border-foreground/25">
                    <CardContent className="flex items-start gap-4 p-5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground transition-transform duration-200 group-hover:scale-105">
                        <Icon className="size-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <h3 className="text-sm font-semibold">
                          {method.title}
                        </h3>
                        <p className="text-sm font-bold text-foreground">
                          {method.detail}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {method.subtext}
                        </p>
                        <div className="pt-2">
                          <a
                            href={method.action}
                            onClick={(e) => handleMethodClick(e, method.action)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:underline"
                          >
                            {method.actionLabel}
                            <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                              &rarr;
                            </span>
                          </a>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Headquarters / Hours Card */}
          <motion.div variants={fadeUp}>
            <Card className="border-muted/60">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-bold">
                  <Building className="size-4 text-muted-foreground" />
                  Office Headquarters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-5 pt-0 text-sm text-muted-foreground">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <p>
                    100 TechNova Way, Suite 400
                    <br />
                    San Francisco, CA 94107
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <p>
                    <strong className="text-foreground">Support Hours:</strong>
                    <br />
                    Online Chat: 24/7
                    <br />
                    Phone Line: Mon-Fri, 8 AM - 8 PM EST
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Right Column: Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.1, ease: EASE_60FPS }}
          className="lg:col-span-7"
        >
          <Card className="border-muted/60 shadow-xs">
            <CardHeader className="p-6 pb-4 sm:p-8">
              <CardTitle className="text-lg font-bold">
                Send us a message
              </CardTitle>
              <CardDescription>
                Fill out the form below, and we&apos;ll respond within a few
                hours.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      required
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="h-10.5 rounded-xl border-muted-foreground/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="h-10.5 rounded-xl border-muted-foreground/20"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="topic">How can we help?</Label>
                    <Select
                      value={formData.topic}
                      onValueChange={(val) => {
                        setFormData({ ...formData, topic: val ?? "" });
                        setTopicError(false);
                      }}
                    >
                      <SelectTrigger
                        id="topic"
                        aria-invalid={topicError}
                        className={`h-10.5 rounded-xl ${
                          topicError
                            ? "border-destructive"
                            : "border-muted-foreground/20"
                        }`}
                      >
                        <SelectValue placeholder="Select a topic" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="order">
                          Order Status & Tracking
                        </SelectItem>
                        <SelectItem value="return">
                          Returns & Refunds
                        </SelectItem>
                        <SelectItem value="technical">
                          Technical Support
                        </SelectItem>
                        <SelectItem value="billing">
                          Billing & Payment
                        </SelectItem>
                        <SelectItem value="partnership">
                          Business & Partnerships
                        </SelectItem>
                        <SelectItem value="other">Other Inquiry</SelectItem>
                      </SelectContent>
                    </Select>
                    <AnimatePresence initial={false}>
                      {topicError && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: EASE_60FPS }}
                          className="text-xs text-destructive"
                        >
                          Please select a topic.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="orderNumber">Order Number (Optional)</Label>
                    <Input
                      id="orderNumber"
                      placeholder="e.g. TN-10492"
                      value={formData.orderNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          orderNumber: e.target.value,
                        })
                      }
                      className="h-10.5 rounded-xl border-muted-foreground/20"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    ref={messageInputRef}
                    id="message"
                    required
                    rows={5}
                    placeholder="Describe your issue, question, or inquiry in detail..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="min-h-[120px] resize-none rounded-xl border-muted-foreground/20"
                  />
                </div>

                <motion.div
                  whileHover={!isSubmitting ? { scale: 1.01 } : undefined}
                  whileTap={!isSubmitting ? { scale: 0.985 } : undefined}
                  transition={{ duration: 0.14, ease: EASE_60FPS }}
                >
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-2 h-11 w-full gap-2 rounded-xl font-semibold"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Sending message...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="size-4" />
                      </>
                    )}
                  </Button>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}