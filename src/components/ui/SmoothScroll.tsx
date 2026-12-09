"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { pushExternalScroll, registerLenisInstance } from "@/lib/scroll";

interface SmoothScrollProps {
  children: ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const destroyLenis = () => {
      if (lenis) {
        registerLenisInstance(null);
        lenis.destroy();
        lenis = null;
      }
    };

    const initLenis = () => {
      if (mediaQuery.matches || lenis) return;

      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.0,
        autoRaf: true,
        overscroll: true,
      });

      registerLenisInstance(lenis);
      lenis.on("scroll", ({ scroll, limit }) => {
        pushExternalScroll(scroll, limit);
      });
    };

    initLenis();

    const handleMotionPreferenceChange = () => {
      if (mediaQuery.matches) {
        destroyLenis();
      } else {
        initLenis();
      }
    };

    mediaQuery.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMotionPreferenceChange);
      destroyLenis();
    };
  }, []);

  return <div className="smooth-scroll-wrapper">{children}</div>;
}
