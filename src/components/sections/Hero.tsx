"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronDown,
  Globe,
  Layers,
  MessageSquare,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { HologramAssemblyPhase } from "@/components/ui/HeroCanvas3D";
import {
  HOLOGRAM_SERVICES,
  HOLOGRAM_SERVICE_MAP,
  ServiceHologramId,
} from "@/components/ui/hologram/types";
import { EXPO_OUT, SPRING_SNAPPY, getRevealTransition } from "@/lib/motion";
import { scrollToTarget } from "@/lib/scroll";

const HeroCanvas3D = dynamic(() => import("@/components/ui/HeroCanvas3D"), {
  ssr: false,
});

const SERVICE_ICONS: Record<
  ServiceHologramId,
  React.ComponentType<{ className?: string }>
> = {
  saas: Layers,
  ai: Bot,
  mobile: Smartphone,
  web: Globe,
};

interface FloatingPortfolioCard {
  id: string;
  tag: string;
  title: string;
  metric: string;
  accent: string;
}

const PORTFOLIO_BREAKOUT_CARDS: FloatingPortfolioCard[] = [
  {
    id: "resume-x",
    tag: "AI SaaS Platform",
    title: "Resume-X ATS Engine",
    metric: "9-Dim Scoring • Live Diff",
    accent: "border-[#29d8ff]/40 text-[#7dd3fc]",
  },
  {
    id: "grand-estate",
    tag: "Flagship Web",
    title: "The Grand Estate",
    metric: "Spatial Showcase • Edge CDN",
    accent: "border-[#38bdf8]/40 text-[#bae6fd]",
  },
  {
    id: "edge-core",
    tag: "Cloud Core",
    title: "Multi-Tenant Systems",
    metric: "99.99% SLA • <40ms TTFB",
    accent: "border-[#818cf8]/40 text-[#c7d2fe]",
  },
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeService, setActiveService] = useState<ServiceHologramId>("saas");
  const [assemblyPhase, setAssemblyPhase] =
    useState<HologramAssemblyPhase>("idle");
  const [cardsInteractive, setCardsInteractive] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const syncDesktop = () => setIsDesktop(mq.matches);
    syncDesktop();
    mq.addEventListener("change", syncDesktop);
    return () => mq.removeEventListener("change", syncDesktop);
  }, []);

  const activeSpec = HOLOGRAM_SERVICE_MAP[activeService];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const shouldInteract = latest >= 0.24 && latest <= 0.9;
    setCardsInteractive((prev) => (prev === shouldInteract ? prev : shouldInteract));
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.22, 0.55], [1, 0.45, 0]);
  const dockOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const dockY = useTransform(scrollYProgress, [0, 0.2], [0, 16]);

  // Pedestal flattens into a full-width glowing glassmorphic section divider
  const dividerScaleX = useTransform(scrollYProgress, [0.06, 0.65], [0.24, 1]);
  const dividerOpacity = useTransform(
    scrollYProgress,
    [0.02, 0.22, 0.9],
    [0.28, 0.95, 1]
  );

  // Hologram breaks apart into floating portfolio UI cards on the right stage after dock fades
  const cardsOpacity = useTransform(
    scrollYProgress,
    [0.24, 0.36, 0.78, 0.95],
    [0, 1, 1, 0]
  );
  const cardLeftX = useTransform(scrollYProgress, [0.24, 0.75], [28, -8]);
  const cardRightX = useTransform(scrollYProgress, [0.24, 0.75], [-28, 8]);
  const cardsY = useTransform(scrollYProgress, [0.24, 0.85], [24, -14]);

  const handlePhaseChange = useCallback((phase: HologramAssemblyPhase) => {
    setAssemblyPhase(phase);
  }, []);

  const handleDockKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % HOLOGRAM_SERVICES.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx =
        (idx - 1 + HOLOGRAM_SERVICES.length) % HOLOGRAM_SERVICES.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = HOLOGRAM_SERVICES.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const nextService = HOLOGRAM_SERVICES[nextIdx];
      setActiveService(nextService.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const phaseLabel =
    assemblyPhase === "dissolving"
      ? "Dissolving Particles..."
      : assemblyPhase === "printing"
      ? "Laser Printing Hologram..."
      : `${activeSpec.code} • ${activeSpec.tabLabel} Projected`;

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[100dvh] flex flex-col justify-between overflow-x-clip bg-[#02050b] pt-24 pb-8 sm:pt-26 sm:pb-9 px-4 sm:px-6"
    >
      {/* ── Deep Midnight Atmosphere + Subtle Holographic Ambient Lighting ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 65% at 72% 46%, rgba(41, 216, 255, 0.11) 0%, rgba(14, 165, 233, 0.05) 38%, rgba(2, 5, 11, 0.94) 76%, #000000 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.72) 55%, #000000 100%)",
          }}
        />
      </div>

      {/* ── Desktop Full-Bleed 3D Holographic Projection Stage ── */}
      <div className="hidden lg:block lg:absolute lg:inset-0 z-0 pointer-events-none">
        <HeroCanvas3D
          activeService={activeService}
          onAssemblyPhaseChange={handlePhaseChange}
        />
      </div>

      {/* ── Main Hero Content ── */}
      <div className="relative z-10 mx-auto max-w-7xl w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: High-Contrast Editorial Copy & Live Service Specs */}
          <m.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: copyY, opacity: copyOpacity }
            }
            className="lg:col-span-6 text-center lg:text-left"
          >
            {/* Live Hologram Status Pill */}
            <m.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EXPO_OUT }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#091526]/80 border border-[#29d8ff]/25 backdrop-blur-md mb-5 shadow-[0_0_24px_rgba(41,216,255,0.12)]"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full bg-[#29d8ff] opacity-75 ${
                    assemblyPhase === "idle" ? "animate-ping" : "animate-pulse"
                  }`}
                />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#29d8ff]" />
              </span>
              <span className="text-[11px] sm:text-xs font-mono tracking-wide text-[#bae6fd]">
                {phaseLabel}
              </span>
            </m.div>

            {/* Hero Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.1rem] font-bold tracking-[-0.04em] text-white leading-[1.14]">
              <span className="sr-only">
                DevSyntix — Custom Software Development, AI Systems, Mobile Apps
                &amp; Scalable SaaS Solutions.{" "}
              </span>

              <span className="block overflow-hidden pt-[0.14em] -mt-[0.14em] pb-[0.24em] -mb-[0.24em]">
                <m.span
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "125%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.06, ease: EXPO_OUT }}
                >
                  Building{" "}
                  <span className="inline-block pt-[0.08em] -mt-[0.08em] pb-[0.14em] -mb-[0.14em] bg-gradient-to-r from-white via-[#e0f2fe] to-[#94a3b8] bg-clip-text text-transparent">
                    Digital
                  </span>
                </m.span>
              </span>

              <span className="block overflow-hidden pt-[0.14em] -mt-[0.14em] pb-[0.24em] -mb-[0.24em]">
                <m.span
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "125%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.14, ease: EXPO_OUT }}
                >
                  Experiences.
                </m.span>
              </span>

              <span className="block overflow-hidden pt-[0.14em] -mt-[0.14em] pb-[0.24em] -mb-[0.24em]">
                <m.span
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "125%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.22, ease: EXPO_OUT }}
                >
                  Engineering{" "}
                  <span className="inline-block pt-[0.08em] -mt-[0.08em] pb-[0.14em] -mb-[0.14em] bg-gradient-to-r from-[#67e8f9] via-[#29d8ff] to-[#60a5fa] bg-clip-text text-transparent">
                    Tomorrow.
                  </span>
                </m.span>
              </span>
            </h1>

            {/* Dynamic Service Description Synced to Active Hologram */}
            <div className="mt-4 sm:mt-5 min-h-[68px] flex items-center justify-center lg:justify-start">
              <AnimatePresence mode="wait">
                <m.p
                  key={activeSpec.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EXPO_OUT }}
                  className="max-w-xl text-sm sm:text-base text-[#b8c4d4] leading-relaxed"
                >
                  <span className="text-[#67e8f9] font-semibold">
                    {activeSpec.title}:
                  </span>{" "}
                  {activeSpec.subtitle}
                </m.p>
              </AnimatePresence>
            </div>

            {/* CTAs */}
            <m.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: EXPO_OUT }}
              className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4"
            >
              <button
                type="button"
                onClick={() => scrollToTarget("#services")}
                className="ios-btn group relative inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-3.5 text-sm font-semibold tracking-tight text-[#020617] rounded-full bg-gradient-to-r from-[#67e8f9] via-[#29d8ff] to-[#38bdf8] shadow-[0_10px_34px_rgba(41,216,255,0.34)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67e8f9]"
              >
                <span>Explore Our Services</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget("#contact")}
                className="ios-btn group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 text-sm font-semibold tracking-tight text-white rounded-full bg-[#0a1628]/70 border border-[#29d8ff]/25 backdrop-blur-md hover:border-[#29d8ff]/60 hover:bg-[#0f223d]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70"
              >
                <MessageSquare
                  aria-hidden="true"
                  className="w-4 h-4 text-[#29d8ff] transition-transform group-hover:scale-110"
                />
                <span>Let&apos;s Talk</span>
              </button>
            </m.div>

            {/* Synced Hologram Telemetry Triad */}
            <m.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={getRevealTransition(0.42, 0.5)}
              className="mt-7 sm:mt-9 pt-5 border-t border-white/[0.1] max-w-lg mx-auto lg:mx-0"
            >
              <AnimatePresence mode="wait">
                <m.div
                  key={activeSpec.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-3 gap-3 sm:gap-5 text-center lg:text-left"
                >
                  {activeSpec.metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="text-sm sm:text-base md:text-lg font-bold tracking-tight text-white">
                        {metric.value}
                      </div>
                      <div className="text-[11px] sm:text-xs text-[#8da2ba] font-medium mt-0.5">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </m.div>
              </AnimatePresence>
            </m.div>
          </m.div>

          {/* Right Column: Mobile Holographic Stage (Desktop canvas fills full right half cleanly) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center lg:min-h-[480px] xl:min-h-[530px]">
            <div className="lg:hidden relative w-full h-[265px] sm:h-[320px] rounded-[26px] border border-[#29d8ff]/20 bg-[#040c18]/80 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <HeroCanvas3D
                activeService={activeService}
                onAssemblyPhaseChange={handlePhaseChange}
              />
              <div className="pointer-events-none absolute top-3 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#020812]/80 border border-[#29d8ff]/25 text-[10px] font-mono text-[#7dd3fc]">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>3D Hologram Stage</span>
              </div>
              <div className="pointer-events-none absolute bottom-3 right-3.5 text-[10px] font-mono text-white/55">
                {activeSpec.stackTags.slice(0, 2).join(" • ")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scroll Breakout: Floating Portfolio UI Cards (appear cleanly on right stage after dock fades) ── */}
      {!prefersReducedMotion && (
        <m.div
          style={{ opacity: cardsOpacity, y: cardsY }}
          aria-hidden={!cardsInteractive}
          className="hidden lg:grid grid-cols-3 pointer-events-none absolute right-6 xl:right-12 bottom-9 z-20 w-[52%] max-w-[660px] gap-3 items-end"
        >
          {PORTFOLIO_BREAKOUT_CARDS.map((card, idx) => {
            const xMotion =
              idx === 0 ? cardLeftX : idx === 2 ? cardRightX : undefined;
            return (
              <m.button
                key={card.id}
                type="button"
                tabIndex={cardsInteractive ? 0 : -1}
                style={xMotion ? { x: xMotion } : undefined}
                onClick={() => scrollToTarget("#projects")}
                className={`${
                  cardsInteractive ? "pointer-events-auto" : "pointer-events-none"
                } cursor-pointer group rounded-2xl border bg-[#061224]/86 backdrop-blur-md p-3 text-left shadow-[0_18px_45px_rgba(0,0,0,0.75)] transition-colors hover:bg-[#0b1f3a]/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] ${card.accent}`}
              >
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider opacity-85">
                  <span className="truncate">{card.tag}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="mt-1 text-xs font-semibold text-white truncate">
                  {card.title}
                </div>
                <div className="mt-0.5 text-[10px] text-[#94a3b8] truncate">
                  {card.metric}
                </div>
              </m.button>
            );
          })}
        </m.div>
      )}

      {/* ── Bottom Holographic Service Dock (Triggers Dissolve & Laser-Print Assembly) ── */}
      <m.div
        style={
          prefersReducedMotion || !isDesktop
            ? undefined
            : { opacity: dockOpacity, y: dockY }
        }
        className="relative z-20 mx-auto max-w-4xl w-full mt-3 lg:mt-2"
      >
        <div className="flex flex-col items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Holographic service stage selector"
            className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-[#071120]/85 border border-[#29d8ff]/22 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(125,211,252,0.2)]"
          >
            {HOLOGRAM_SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.id];
              const isSelected = activeService === service.id;

              return (
                <button
                  key={service.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveService(service.id)}
                  onKeyDown={(e) => handleDockKeyDown(e, idx)}
                  className={`relative cursor-pointer inline-flex items-center justify-center sm:justify-start gap-2 px-3.5 py-2.5 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] ${
                    isSelected
                      ? "text-white"
                      : "text-[#94a3b8] hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <m.span
                      layoutId="hologramDockActive"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl sm:rounded-full bg-gradient-to-r from-[#29d8ff]/25 via-[#0ea5e9]/20 to-[#38bdf8]/25 border border-[#29d8ff]/60 shadow-[0_0_24px_rgba(41,216,255,0.28)] pointer-events-none"
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={`relative z-10 w-3.5 h-3.5 ${
                      isSelected ? "text-[#67e8f9]" : "text-[#64748b]"
                    }`}
                  />
                  <span className="relative z-10 whitespace-nowrap">
                    {service.tabLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono text-[#7c93ad]">
            <span>Move pointer to orbit stage</span>
            <span aria-hidden="true">&bull;</span>
            <button
              type="button"
              onClick={() => scrollToTarget("#about")}
              className="inline-flex items-center gap-1 text-[#7dd3fc] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] rounded px-1"
            >
              <span>Scroll to expand portfolio cards</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </m.div>

      {/* ── Flattening Glass Pedestal -> Full-Width Section Divider Seam ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center"
      >
        <m.div
          style={
            prefersReducedMotion
              ? { scaleX: 1, opacity: 0.7 }
              : { scaleX: dividerScaleX, opacity: dividerOpacity }
          }
          className="origin-center w-full h-[3px] bg-gradient-to-r from-transparent via-[#29d8ff] to-transparent shadow-[0_0_24px_rgba(41,216,255,0.75)]"
        />
        <m.div
          style={
            prefersReducedMotion
              ? { scaleX: 1, opacity: 0.35 }
              : { scaleX: dividerScaleX, opacity: dividerOpacity }
          }
          className="origin-center w-full h-3 bg-gradient-to-b from-[#29d8ff]/20 to-transparent backdrop-blur-sm"
        />
      </div>
    </section>
  );
}
