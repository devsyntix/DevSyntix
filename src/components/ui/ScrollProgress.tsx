"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeScroll } from "@/lib/scroll";

export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    return subscribeScroll(({ scrollY, progress }) => {
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${progress}, 1, 1)`;
      }

      const nextVisible = scrollY > 15;
      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setIsVisible(nextVisible);
      }
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={barRef}
        className="h-full w-full bg-gradient-to-r from-[#29d8ff] via-[#0071e3] via-[#af52de] to-[#ff2d55] will-change-transform"
        style={{
          transform: "scale3d(0, 1, 1)",
          transformOrigin: "left",
        }}
      />
    </div>
  );
}
