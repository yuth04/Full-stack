"use client";

import * as React from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.12, // Crisp, responsive high-refresh feel (lower = smoother/floatier, higher = snappier)
      smoothWheel: true,
      syncTouch: false, // Keep native 120Hz touch inertia untouched on mobile/touchscreens
      anchors: true, // Smooth scroll to #hash links automatically
    });

    let rafId = 0;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}