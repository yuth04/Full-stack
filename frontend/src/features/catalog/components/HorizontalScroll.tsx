"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface HorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
}

export function HorizontalScroll({ children, className }: HorizontalScrollProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.6;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <div className={cn("relative group", className)}>
      {/* Left control — desktop only */}
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className="absolute left-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border bg-background/90 p-1.5 shadow-sm transition-opacity hover:bg-background lg:flex lg:opacity-0 lg:group-hover:opacity-100"
      >
        <ChevronLeft className="size-4" />
      </button>

      {/* Scroll viewport — scrollbar hidden, native touch preserved */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {/* Right control — desktop only */}
      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className="absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border bg-background/90 p-1.5 shadow-sm transition-opacity hover:bg-background lg:flex lg:opacity-0 lg:group-hover:opacity-100"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}