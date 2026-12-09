"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  SCROLL_VIEWPORT,
  SPRING_SNAPPY,
  getRevealTransition,
} from "@/lib/motion";

type LayerId = "all" | "01" | "02" | "03" | "04";

const SERVICE_LAYER_META: Record<
  string,
  { layer: Exclude<LayerId, "all">; label: string; accent: string }
> = {
  "Web Application Development": {
    layer: "01",
    label: "Layer 01 • UI",
    accent: "text-[#29d8ff] border-[#29d8ff]/25 bg-[#29d8ff]/[0.07]",
  },
  "Mobile Application Development": {
    layer: "01",
    label: "Layer 01 • Mobile",
    accent: "text-[#29d8ff] border-[#29d8ff]/25 bg-[#29d8ff]/[0.07]",
  },
  "UI/UX Design": {
    layer: "01",
    label: "Layer 01 • Design",
    accent: "text-[#29d8ff] border-[#29d8ff]/25 bg-[#29d8ff]/[0.07]",
  },
  "Custom Software Development": {
    layer: "02",
    label: "Layer 02 • Core",
    accent: "text-[#818cf8] border-[#6366f1]/30 bg-[#6366f1]/[0.08]",
  },
  "SaaS Product Development": {
    layer: "02",
    label: "Layer 02 • SaaS",
    accent: "text-[#818cf8] border-[#6366f1]/30 bg-[#6366f1]/[0.08]",
  },
  "API Development & Integration": {
    layer: "02",
    label: "Layer 02 • APIs",
    accent: "text-[#818cf8] border-[#6366f1]/30 bg-[#6366f1]/[0.08]",
  },
  "AI & Automation": {
    layer: "03",
    label: "Layer 03 • AI",
    accent: "text-[#c084fc] border-[#af52de]/30 bg-[#af52de]/[0.08]",
  },
  "Cloud Solutions & Integration": {
    layer: "04",
    label: "Layer 04 • Cloud",
    accent: "text-[#60a5fa] border-[#0071e3]/30 bg-[#0071e3]/[0.08]",
  },
};

const LAYER_FILTERS: { id: LayerId; label: string }[] = [
  { id: "all", label: "Full Stack (8)" },
  { id: "01", label: "01 Experience UI" },
  { id: "02", label: "02 API & Core" },
  { id: "03", label: "03 AI Automation" },
  { id: "04", label: "04 Edge Cloud" },
];

export default function Services() {
  const [selectedLayer, setSelectedLayer] = useState<LayerId>("all");
  const prefersReducedMotion = Boolean(useReducedMotion());

  const filteredServices = useMemo(() => {
    if (selectedLayer === "all") return siteConfig.services;
    return siteConfig.services.filter(
      (service) =>
        (SERVICE_LAYER_META[service.title]?.layer ?? "02") === selectedLayer
    );
  }, [selectedLayer]);

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-black px-3.5 sm:px-6 py-12 sm:py-24 md:py-32"
    >
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[380px] sm:h-[680px] w-[380px] sm:w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full ambient-glow-blend"
      />

      <div className="mx-auto max-w-7xl">
        <SectionHeading
          tag="Engineering Capabilities"
          title="Custom Software & SaaS Solutions."
          subtitle="Comprehensive software development, web application engineering, SaaS platform architecture, and AI automation mapped directly across our 4-layer stack."
        />

        {/* Stack Layer Filter Bar */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={getRevealTransition(0.05, 0.5)}
          className="mt-7 sm:mt-11 flex justify-center"
        >
          <div
            role="tablist"
            aria-label="Filter capabilities by architecture layer"
            className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-white/[0.05] border border-white/15 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.16)]"
          >
            {LAYER_FILTERS.map((filter) => {
              const isActive = selectedLayer === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedLayer(filter.id)}
                  className={`ios-btn relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70 ${
                    isActive ? "text-white" : "text-[#9898a2] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <m.span
                      layoutId="serviceLayerPill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white/[0.14] border border-white/20 shadow-[0_4px_14px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </m.div>

        {/* Responsive Capability Cards */}
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 mt-7 sm:mt-12">
            {filteredServices.map((service, index) => {
              const Icon = service.icon;
              const meta = SERVICE_LAYER_META[service.title] ?? {
                layer: "02" as const,
                label: "Layer 02 • Core",
                accent: "text-[#818cf8] border-[#6366f1]/30 bg-[#6366f1]/[0.08]",
              };

              return (
                <m.div
                  key={service.title}
                  layout={!prefersReducedMotion}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 24, scale: 0.97 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, scale: 0.96 }
                  }
                  viewport={SCROLL_VIEWPORT}
                  transition={getRevealTransition((index % 4) * 0.06, 0.5)}
                  className="h-full"
                >
                  <SpotlightCard className="h-full relative flex flex-col p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-[28px] overflow-hidden group">
                    {/* Specular top corner highlight */}
                    <div className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

                    {/* Icon + Layer Tag */}
                    <div className="flex items-center justify-between gap-2 mb-3 sm:mb-5">
                      <div
                        aria-hidden="true"
                        className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-white/[0.08] border border-white/15 text-[#29d8ff] shadow-inner group-hover:scale-105 transition-transform duration-300"
                      >
                        <Icon
                          className="h-5 w-5 sm:h-6 sm:w-6"
                          strokeWidth={1.75}
                        />
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${meta.accent}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {/* Service Title */}
                    <h3 className="text-sm sm:text-base lg:text-lg font-semibold tracking-tight text-white mb-1.5 sm:mb-2 group-hover:text-[#29d8ff] transition-colors leading-snug">
                      {service.title}
                    </h3>

                    {/* Service Description */}
                    <p className="text-xs sm:text-sm leading-relaxed text-[#9898a2]">
                      {service.description}
                    </p>
                  </SpotlightCard>
                </m.div>
              );
            })}
          </div>
        </AnimatePresence>
      </div>
    </section>
  );
}
