"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  MessageSquare,
  Layers,
  Cpu,
  Bot,
  Cloud,
  ChevronDown,
} from "lucide-react";
import { EXPO_OUT, SPRING_SNAPPY, getRevealTransition } from "@/lib/motion";
import { scrollToTarget } from "@/lib/scroll";

// WebGL 3D Exploded Software Stack loads client-side cleanly
const HeroCanvas3D = dynamic(() => import("@/components/ui/HeroCanvas3D"), {
  ssr: false,
});

interface StackLayerSpec {
  id: string;
  code: string;
  title: string;
  spec: string;
  accent: string;
  dotColor: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STACK_LAYERS: StackLayerSpec[] = [
  {
    id: "ui",
    code: "01",
    title: "Experience UI",
    spec: "Next.js 16 • Spatial UI",
    accent: "text-[#29d8ff] border-[#29d8ff]/40 bg-[#29d8ff]/10",
    dotColor: "bg-[#29d8ff] shadow-[0_0_8px_#29d8ff]",
    icon: Layers,
  },
  {
    id: "api",
    code: "02",
    title: "API & Core",
    spec: "Multi-Tenant • Auth Core",
    accent: "text-[#818cf8] border-[#6366f1]/45 bg-[#6366f1]/12",
    dotColor: "bg-[#818cf8] shadow-[0_0_8px_#818cf8]",
    icon: Cpu,
  },
  {
    id: "ai",
    code: "03",
    title: "AI Automation",
    spec: "LLM Agents • Workflows",
    accent: "text-[#c084fc] border-[#af52de]/45 bg-[#af52de]/12",
    dotColor: "bg-[#c084fc] shadow-[0_0_8px_#c084fc]",
    icon: Bot,
  },
  {
    id: "cloud",
    code: "04",
    title: "Edge Cloud",
    spec: "AWS & Edge • 99.99% SLA",
    accent: "text-[#60a5fa] border-[#0071e3]/45 bg-[#0071e3]/12",
    dotColor: "bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]",
    icon: Cloud,
  },
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);
  const [pinnedLayer, setPinnedLayer] = useState<number | null>(null);
  const activeLayer = hoveredLayer ?? pinnedLayer;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.7, 0.15]);
  const hudY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);

  const handleLayerToggle = (idx: number) => {
    setPinnedLayer((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[100dvh] flex items-center overflow-x-clip bg-black pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-24 lg:pb-14 px-4 sm:px-6"
    >
      {/* ── Ambient Lighting Anchored Right (keeps Left Typography Pure High-Contrast) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-1/2 right-[-8%] -translate-y-1/2 h-[420px] sm:h-[640px] w-[420px] sm:w-[680px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(41, 216, 255, 0.14) 0%, rgba(175, 82, 222, 0.11) 38%, rgba(0, 113, 227, 0.05) 58%, transparent 74%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.45) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* ── Desktop Full-Bleed 3D Stage (Right-aligned inside canvas) ── */}
      <div className="hidden lg:block lg:absolute lg:inset-0 z-0 pointer-events-none">
        <HeroCanvas3D activeLayer={activeLayer} />
      </div>

      {/* ── Main Content Grid ── */}
      <div className="relative z-10 mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Pure-Contrast Editorial Copy & CTAs */}
        <m.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: copyY, opacity: copyOpacity }
          }
          className="lg:col-span-6 xl:col-span-6 text-center lg:text-left"
        >
          {/* Status Pill */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EXPO_OUT }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.14] backdrop-blur-md mb-5 sm:mb-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#29d8ff] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#29d8ff]" />
            </span>
            <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-white/95">
              Next-Gen Software Engineering &bull; SaaS &bull; AI
            </span>
          </m.div>

          {/* Masked Line-by-Line Hero Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] font-bold tracking-[-0.04em] text-white leading-[1.06]">
            <span className="sr-only">
              DevSyntix — Custom Software Development &amp; Scalable SaaS Solutions.{" "}
            </span>

            <span className="block overflow-hidden pb-1">
              <m.span
                className="block"
                initial={prefersReducedMotion ? false : { y: "108%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.08, ease: EXPO_OUT }}
              >
                Building{" "}
                <span className="bg-gradient-to-r from-white via-[#f5f5f7] to-[#b4b4c0] bg-clip-text text-transparent">
                  Digital
                </span>
              </m.span>
            </span>

            <span className="block overflow-hidden pb-1">
              <m.span
                className="block"
                initial={prefersReducedMotion ? false : { y: "108%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.18, ease: EXPO_OUT }}
              >
                Experiences.
              </m.span>
            </span>

            <span className="block overflow-hidden pb-1.5">
              <m.span
                className="block"
                initial={prefersReducedMotion ? false : { y: "108%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.28, ease: EXPO_OUT }}
              >
                Engineering{" "}
                <span className="bg-gradient-to-r from-[#5ee7ff] via-[#a78bfa] to-[#38bdf8] bg-clip-text text-transparent">
                  Tomorrow.
                </span>
              </m.span>
            </span>
          </h1>

          {/* High-Contrast Subheadline */}
          <m.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36, ease: EXPO_OUT }}
            className="mx-auto lg:mx-0 mt-4 sm:mt-6 max-w-xl text-sm sm:text-base md:text-lg text-[#b8b8c2] leading-relaxed font-normal tracking-[-0.015em]"
          >
            DevSyntix transforms ideas into resilient digital products through custom
            software architecture, responsive web platforms, intelligent AI
            automation, and cloud-native SaaS systems.
          </m.p>

          {/* CTA Buttons */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.44, ease: EXPO_OUT }}
            className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4"
          >
            <button
              type="button"
              onClick={() => scrollToTarget("#services")}
              className="apple-intelligence-glow ios-btn group relative inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-3.5 text-sm font-semibold tracking-tight text-white rounded-full bg-white/[0.12] backdrop-blur-md border border-white/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_10px_35px_rgba(41,216,255,0.28)] hover:bg-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70"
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
              className="ios-btn group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 text-sm font-semibold tracking-tight text-white rounded-full bg-white/[0.05] border border-white/15 backdrop-blur-md hover:border-white/35 hover:bg-white/[0.09] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70"
            >
              <MessageSquare
                aria-hidden="true"
                className="w-4 h-4 text-[#29d8ff] transition-transform group-hover:scale-110"
              />
              <span>Let&apos;s Talk</span>
            </button>
          </m.div>

          {/* Precision Metrics Triad */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={getRevealTransition(0.52, 0.55)}
            className="mt-8 sm:mt-11 pt-6 border-t border-white/[0.1] max-w-lg mx-auto lg:mx-0 grid grid-cols-3 gap-3 sm:gap-6 text-center lg:text-left"
          >
            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white">
                100%
              </div>
              <div className="text-[11px] sm:text-xs text-[#9898a2] font-medium mt-0.5">
                Code Precision
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight leading-snug pb-0.5 bg-gradient-to-r from-[#5ee7ff] to-[#38bdf8] bg-clip-text text-transparent">
                Enterprise
              </div>
              <div className="text-[11px] sm:text-xs text-[#9898a2] font-medium mt-0.5">
                Architecture
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#c084fc]">
                Infinite
              </div>
              <div className="text-[11px] sm:text-xs text-[#9898a2] font-medium mt-0.5">
                Scalability
              </div>
            </div>
          </m.div>
        </m.div>

        {/* Right Column: Mobile/Tablet 3D Stage + Interactive Exploded Stack HUD */}
        <m.div
          style={prefersReducedMotion ? undefined : { y: hudY }}
          className="lg:col-span-6 xl:col-span-6 flex flex-col items-center lg:items-end justify-end lg:min-h-[580px] xl:min-h-[620px]"
        >
          {/* Mobile & Tablet dedicated 3D viewport (zero text collision) */}
          <div className="lg:hidden relative w-full h-[250px] sm:h-[310px] mb-4 rounded-[28px] border border-white/[0.08] bg-white/[0.015] overflow-hidden">
            <HeroCanvas3D activeLayer={activeLayer} />
            <div className="pointer-events-none absolute top-3 left-3.5 px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-[10px] font-mono text-white/75">
              Exploded Stack &bull; 4 Layers
            </div>
          </div>

          {/* Interactive 4-Layer Architecture Selector synced with 3D Slabs */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.48, ease: EXPO_OUT }}
            className="w-full max-w-md lg:max-w-[490px] rounded-[26px] ios-glass p-3 sm:p-3.5 border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.22)]"
          >
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/[0.08]">
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#9898a2]">
                Architecture Inspector
              </span>
              <span className="text-[10px] font-mono text-[#29d8ff]">
                {activeLayer !== null
                  ? `Layer ${STACK_LAYERS[activeLayer].code}`
                  : "Interactive 3D"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {STACK_LAYERS.map((layer, idx) => {
                const Icon = layer.icon;
                const isSelected = activeLayer === idx;

                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={pinnedLayer === idx}
                    onMouseEnter={() => setHoveredLayer(idx)}
                    onMouseLeave={() => setHoveredLayer(null)}
                    onFocus={() => setHoveredLayer(idx)}
                    onBlur={() => setHoveredLayer(null)}
                    onClick={() => handleLayerToggle(idx)}
                    className={`ios-btn relative flex items-center gap-2.5 sm:gap-3 w-full text-left px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-2xl border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/60 ${
                      isSelected
                        ? "border-white/25 bg-white/[0.08]"
                        : "border-transparent bg-white/[0.025] hover:bg-white/[0.06] hover:border-white/12"
                    }`}
                  >
                    {isSelected && (
                      <m.span
                        layoutId="heroLayerActive"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-2xl border border-[#29d8ff]/35 bg-gradient-to-r from-[#29d8ff]/[0.09] to-transparent pointer-events-none"
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className={`relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border ${layer.accent}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-white/45">
                          {layer.code}
                        </span>
                        <span className="text-xs font-semibold text-white truncate">
                          {layer.title}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#9898a2] truncate mt-0.5">
                        {layer.spec}
                      </p>
                    </div>

                    <span
                      className={`relative z-10 w-1.5 h-1.5 rounded-full flex-shrink-0 transition-opacity ${
                        layer.dotColor
                      } ${isSelected ? "opacity-100" : "opacity-35"}`}
                    />
                  </button>
                );
              })}
            </div>
          </m.div>
        </m.div>
      </div>

      {/* ── Smooth Scroll Storytelling Cue ── */}
      <m.button
        type="button"
        onClick={() => scrollToTarget("#about")}
        style={prefersReducedMotion ? undefined : { opacity: scrollCueOpacity }}
        aria-label="Scroll down to explore architecture"
        className="hidden sm:inline-flex items-center gap-2 absolute bottom-5 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-medium text-white/65 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70"
      >
        <span>Scroll to explore</span>
        <ChevronDown
          aria-hidden="true"
          className="w-3.5 h-3.5 text-[#29d8ff] animate-bounce"
        />
      </m.button>
    </section>
  );
}
