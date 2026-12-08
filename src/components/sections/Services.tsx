"use client";

import React from "react";
import { m } from "motion/react";
import { siteConfig } from "@/config/site";
import SectionHeading from "@/components/ui/SectionHeading";
import { SCROLL_VIEWPORT, getRevealTransition } from "@/lib/motion";

export default function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-black px-3.5 sm:px-6 py-10 sm:py-20 md:py-32">
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[380px] sm:h-[680px] w-[380px] sm:w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full ambient-glow-blend"
      />

      <div className="mx-auto max-w-7xl">
        <SectionHeading
          tag="Engineering Capabilities"
          title="Custom Software & SaaS Solutions."
          subtitle="Comprehensive software development, web application engineering, SaaS platform architecture, and AI automation tailored to your business needs."
        />

        {/* iOS 27 Squircle Service Grid - 2 Columns on Mobile for Compact View */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-6 mt-6 sm:mt-12 lg:mt-20">
          {siteConfig.services.map((service, index) => {
            const Icon = service.icon;

            return (
              <m.div
                key={service.title}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={SCROLL_VIEWPORT}
                transition={getRevealTransition((index % 4) * 0.07, 0.55)}
                className="h-full"
              >
                <div className="ios-glass-card h-full relative flex flex-col p-3.5 sm:p-6 lg:p-7 rounded-xl sm:rounded-[28px] overflow-hidden group cursor-pointer">
                  {/* Specular top corner highlight */}
                  <div className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

                  {/* Icon capsule */}
                  <div className="mb-2 sm:mb-4">
                    <div className="flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-2xl bg-white/[0.08] border border-white/15 text-[#29d8ff] shadow-inner group-hover:scale-105 transition-transform duration-300">
                      <Icon className="h-4 w-4 sm:h-6 sm:w-6" strokeWidth={1.75} />
                    </div>
                  </div>

                  {/* Service Title */}
                  <h3 className="text-xs sm:text-base lg:text-lg font-semibold tracking-tight text-white mb-1 sm:mb-2 group-hover:text-[#29d8ff] transition-colors leading-snug">
                    {service.title}
                  </h3>

                  {/* Service Description */}
                  <p className="text-[10px] sm:text-sm leading-tight sm:leading-relaxed text-[#86868b] line-clamp-2 sm:line-clamp-none">
                    {service.description}
                  </p>
                </div>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
