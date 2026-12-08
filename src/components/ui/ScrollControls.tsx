"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { ArrowUp, ChevronDown } from "lucide-react";
import { subscribeScroll } from "@/lib/scroll";

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ScrollControls() {
  const [scrolledDown, setScrolledDown] = useState(false);
  const scrolledDownRef = useRef(false);
  const progressCircleRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    return subscribeScroll(({ scrollY, progress }) => {
      const nextScrolledDown = scrollY > 300;
      if (nextScrolledDown !== scrolledDownRef.current) {
        scrolledDownRef.current = nextScrolledDown;
        setScrolledDown(nextScrolledDown);
      }

      if (nextScrolledDown && progressCircleRef.current) {
        const strokeDashoffset = CIRCUMFERENCE - progress * CIRCUMFERENCE;
        progressCircleRef.current.style.strokeDashoffset = `${strokeDashoffset}`;
      }
    });
  }, []);

  const handleClick = useCallback(() => {
    if (scrolledDown) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const target =
        document.getElementById("services") || document.getElementById("about");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" });
      }
    }
  }, [scrolledDown]);

  return (
    <div
      className={`fixed bottom-[74px] right-4 sm:bottom-[96px] sm:right-8 z-40 transition-[opacity,transform] duration-300 ease-out ${
        scrolledDown
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-label={scrolledDown ? "Scroll up to top" : "Scroll down to explore"}
        className="group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full ios-glass border border-white/20 shadow-[0_12px_35px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:border-[#29d8ff]/50 hover:shadow-[0_0_25px_rgba(41,216,255,0.35)] active:scale-95 transition-[border-color,box-shadow,transform] duration-200 bg-black/70"
      >
        {/* SVG Circular Progress Ring */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-0.5"
          viewBox="0 0 44 44"
          aria-hidden="true"
        >
          {/* Background track */}
          <circle
            cx="22"
            cy="22"
            r={RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="2.5"
          />
          {/* Progress stroke updated via ref without React re-renders */}
          <circle
            ref={progressCircleRef}
            cx="22"
            cy="22"
            r={RADIUS}
            fill="none"
            stroke="url(#scrollGradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}
          />
          <defs>
            <linearGradient id="scrollGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#29d8ff" />
              <stop offset="50%" stopColor="#0071e3" />
              <stop offset="100%" stopColor="#af52de" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center Dynamic Icon */}
        <div className="relative z-10 text-white/90 group-hover:text-[#29d8ff] transition-colors duration-300">
          {scrolledDown ? (
            <ArrowUp
              className="w-4 h-4 sm:w-4.5 sm:h-4.5 transition-transform duration-300 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          ) : (
            <ChevronDown
              className="w-4 h-4 sm:w-4.5 sm:h-4.5 animate-bounce transition-transform duration-300"
              strokeWidth={2.25}
            />
          )}
        </div>

        {/* Apple Tooltip on Desktop hover */}
        <span className="pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-tight text-white/90 bg-black/85 border border-white/15 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200 hidden sm:block whitespace-nowrap shadow-lg">
          {scrolledDown ? "Back to Top" : "Scroll Down"}
        </span>
      </button>
    </div>
  );
}
