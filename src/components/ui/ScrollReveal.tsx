"use client";

import { type ReactNode } from "react";
import { m } from "motion/react";
import { APPLE_EASE, SCROLL_VIEWPORT } from "@/lib/motion";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "none";
  once?: boolean;
}

export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  once = true,
}: ScrollRevealProps) {
  const initialY = direction === "up" ? 24 : direction === "down" ? -24 : 0;

  return (
    <m.div
      initial={{ opacity: 0, y: initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ ...SCROLL_VIEWPORT, once }}
      transition={{
        duration: 0.55,
        delay: delay / 1000,
        ease: APPLE_EASE,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
