"use client";

import React, { useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { siteConfig } from "@/config/site";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { SCROLL_VIEWPORT, getRevealTransition } from "@/lib/motion";

const counterStats = [
  { label: "Uptime SLA", value: "99.99%" },
  { label: "Delivery Velocity", value: "3x" },
  { label: "Dedicated Support", value: "24/7" },
  { label: "Modern Toolsets", value: "50+" },
];

export default function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start center", "end end"],
  });

  const railScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      ref={sectionRef}
      id="why-us"
      className="relative overflow-x-clip bg-black px-3.5 sm:px-6 py-12 sm:py-24 md:py-32"
    >
      {/* Background radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 -z-10 h-[320px] sm:h-[520px] w-[320px] sm:w-[520px] rounded-full ambient-glow-purple"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-20 -z-10 h-[320px] sm:h-[520px] w-[320px] sm:w-[520px] rounded-full ambient-glow-blue"
      />

      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky Left Storytelling Panel (Desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-6 sm:space-y-8">
          <div className="text-center lg:text-left">
            <div className="hidden lg:block">
              <SectionHeading
                tag="Why DevSyntix"
                title="Engineered for Scalable Performance."
                subtitle="We deliver uncompromising quality, modern architecture, and custom software solutions that give growing businesses a strategic digital advantage."
                centered={false}
              />
            </div>
            <div className="lg:hidden">
              <SectionHeading
                tag="Why DevSyntix"
                title="Engineered for Scalable Performance."
                subtitle="We deliver uncompromising quality, modern architecture, and custom software solutions that give growing businesses a strategic digital advantage."
                centered
              />
            </div>
          </div>

          {/* Apple Control Center SLA Metrics */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SCROLL_VIEWPORT}
            transition={getRevealTransition(0.1, 0.55)}
            className="p-2 rounded-2xl sm:rounded-[28px] ios-glass border border-white/15"
          >
            <div className="grid grid-cols-2 gap-2">
              {counterStats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 sm:p-5 rounded-xl sm:rounded-[20px] bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-center lg:text-left"
                >
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold tracking-tight text-[#9898a2] mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </m.div>

          {/* Desktop Scroll-Progress Architectural Rail */}
          <div className="hidden lg:flex items-center gap-3 px-2 pt-1">
            <div className="relative w-1 h-16 rounded-full bg-white/10 overflow-hidden">
              <m.div
                style={
                  prefersReducedMotion ? undefined : { scaleY: railScaleY }
                }
                className="w-full h-full bg-gradient-to-b from-[#29d8ff] via-[#6366f1] to-[#af52de] origin-top"
              />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-white/75">
                6 Core Pillars
              </div>
              <div className="text-xs text-[#86868b]">
                Scroll to inspect engineering standards
              </div>
            </div>
          </div>
        </div>

        {/* Right Scrolling Pillars Column */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 sm:gap-5">
          {siteConfig.whyChooseUs.map((item, index) => {
            const Icon = item.icon;
            const number = String(index + 1).padStart(2, "0");

            return (
              <m.div
                key={item.title}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.98 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={SCROLL_VIEWPORT}
                transition={getRevealTransition(
                  Math.min(index * 0.06, 0.24),
                  0.55
                )}
              >
                <SpotlightCard className="relative flex flex-col sm:flex-row sm:items-start gap-4 p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-[28px] overflow-hidden group">
                  {/* Top specular highlight */}
                  <div className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                  <div className="flex items-center justify-between sm:flex-col sm:items-center sm:gap-3 flex-shrink-0">
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-white/[0.06] border border-white/15 text-[#c084fc] shadow-inner group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[11px] font-mono font-bold tracking-widest text-[#9898a2] bg-white/[0.05] px-2.5 py-0.5 rounded-full border border-white/10">
                      {number}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-lg lg:text-xl font-semibold tracking-tight text-white mb-1.5 group-hover:text-[#29d8ff] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#9898a2]">
                      {item.description}
                    </p>
                  </div>
                </SpotlightCard>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
