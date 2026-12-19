"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Headset, Minus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

type Sender = "agent" | "user";

interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  time: string;
}

const QUICK_REPLIES = [
  "Track my order",
  "Return policy",
  "Warranty info",
  "Talk to a human",
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome-1",
    sender: "agent",
    text: "Hi! Welcome to TechNova Support. How can we help you today?",
    time: "Just now",
  },
];

function getAutoReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("track") || q.includes("order")) {
    return "You can track your order in real time under Profile → Orders. If you share your order number (e.g. TN-10492), I can help check it too.";
  }
  if (q.includes("return") || q.includes("refund")) {
    return "We offer free 30-day returns on most items in original condition. Refunds are processed within 3–5 business days after we receive the package.";
  }
  if (q.includes("warranty") || q.includes("repair")) {
    return "All new devices include a 1-year manufacturer warranty, with select items covered for 2 years.";
  }
  if (q.includes("human") || q.includes("agent")) {
    return "No problem—I've flagged your chat for the next available specialist. Typical wait time is under 2 minutes.";
  }
  return "Thanks for reaching out! A support specialist will review your message shortly. In the meantime, you can also check our Help Center.";
}

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, open]);

  // useEffect(() => {
  //   if (open) {
  //     inputRef.current?.focus();
  //   }
  // }, [open]);

  useEffect(() => {
    return () => {
      if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current);
    };
  }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Clear any pending reply so rapid messages don't stack replies
    if (replyTimeoutRef.current) {
      clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }

    const userMsg: ChatMessage = {
      id: createId("user"),
      sender: "user",
      text: trimmed,
      time: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    replyTimeoutRef.current = setTimeout(() => {
      const agentMsg: ChatMessage = {
        id: createId("agent"),
        sender: "agent",
        text: getAutoReply(trimmed),
        time: formatTime(),
      };
      setIsTyping(false);
      setMessages((prev) => [...prev, agentMsg]);
      replyTimeoutRef.current = null;
    }, 900);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6 lg:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [...EASE_60FPS] }}
            className="mb-3 w-[calc(100vw-2rem)] max-w-sm origin-bottom-right"
          >
            <Card className="flex h-[30rem] max-h-[75vh] flex-col overflow-hidden rounded-2xl border-border/80 shadow-xl">
              {/* Header */}
              <CardHeader className="!flex !flex-row items-center justify-between space-y-0 border-b bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background">
                    <Headset className="size-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold leading-none">
                      TechNova Support
                    </CardTitle>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Online · Replies in minutes
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg"
                    onClick={() => setOpen(false)}
                    aria-label="Minimize chat"
                  >
                    <Minus className="size-4" />
                  </Button> */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 space-y-3 overflow-y-auto p-4">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => {
                    const isUser = msg.sender === "user";
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: [...EASE_60FPS] }}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isUser
                              ? "rounded-br-sm bg-foreground text-background"
                              : "rounded-bl-sm bg-muted text-foreground"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-muted-foreground">
                          {msg.time}
                        </span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Quick replies shown at the start */}
                {messages.length === 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_REPLIES.map((reply) => (
                      <Button
                        key={reply}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-full px-3 text-xs font-normal"
                        onClick={() => sendMessage(reply)}
                      >
                        {reply}
                      </Button>
                    ))}
                  </div>
                )}

                {/* Typing indicator */}
                <AnimatePresence>
                  {isTyping && (
                    <motion.div
                      role="status"
                      aria-label="Agent is typing"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-3.5 py-3"
                    >
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          className="size-1.5 rounded-full bg-muted-foreground"
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            delay: dot * 0.15,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={endRef} />
              </CardContent>

              {/* Input */}
              <CardFooter className="border-t bg-background p-3">
                <form
                  onSubmit={handleSubmit}
                  className="flex w-full items-center gap-2"
                >
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Write a message..."
                    className="h-10 rounded-xl border-muted-foreground/20 text-sm"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isTyping}
                    className="size-10 shrink-0 rounded-xl"
                    aria-label="Send message"
                  >
                    <Send className="size-4" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.16, ease: [...EASE_60FPS] }}
      >
        <Button
          type="button"
          size="icon"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? "Close live chat" : "Open live chat"}
          className="size-12 hover:cursor-pointer rounded-full shadow-lg"
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <X className="size-5" />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <MessageSquare className="size-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>
    </div>
  );
}
