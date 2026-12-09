"use client";

import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { SCROLL_VIEWPORT, getRevealTransition } from "@/lib/motion";

interface Stat {
  value: string;
  numericEnd: number;
  suffix: string;
  label: string;
  sublabel: string;
}

const stats: Stat[] = [
  {
    value: "12",
    numericEnd: 12,
    suffix: "",
    label: "Enterprise Solutions",
    sublabel: "Shipped globally with 100% SLA",
  },
  {
    value: "8",
    numericEnd: 8,
    suffix: "",
    label: "Partner Clients",
    sublabel: "From seed-stage to Fortune 500",
  },
  {
    value: "2+",
    numericEnd: 2,
    suffix: "+",
    label: "Years of Engineering",
    sublabel: "Deep cloud & AI mastery",
  },
  {
    value: "99%",
    numericEnd: 99,
    suffix: "%",
    label: "Client Retention",
    sublabel: "Long-term engineering partnerships",
  },
];

function useCountUp(
  end: number,
  duration = 1800,
  trigger = false,
  disabled = false
): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger || disabled) return;

    let startTimestamp: number | null = null;
    let raf: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));

      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end, duration, trigger, disabled]);

  return disabled ? end : count;
}

function AppleStatCard({
  stat,
  inView,
  index,
  reducedMotion,
}: {
  stat: Stat;
  inView: boolean;
  index: number;
  reducedMotion: boolean;
}) {
  const count = useCountUp(stat.numericEnd, 1800, inView, reducedMotion);

  return (
    <m.div
      initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={SCROLL_VIEWPORT}
      transition={getRevealTransition(index * 0.08, 0.55)}
      className="h-full"
    >
      <SpotlightCard className="h-full p-3.5 sm:p-6 lg:p-8 rounded-xl sm:rounded-[28px] relative overflow-hidden group">
        {/* Specular top corner highlight */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        <div className="flex flex-col gap-0.5 sm:gap-2">
          <div className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white flex items-baseline tabular-nums">
            <span>{reducedMotion ? stat.numericEnd : inView ? count : 0}</span>
            <span className="text-[#29d8ff] text-lg sm:text-3xl ml-0.5">
              {stat.suffix}
            </span>
          </div>
          <h3 className="text-xs sm:text-base font-semibold tracking-tight text-white/90 mt-0.5 sm:mt-2 leading-snug">
            {stat.label}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#9898a2] leading-tight sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
            {stat.sublabel}
          </p>
        </div>
      </SpotlightCard>
    </m.div>
  );
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const bridgeScaleX = useTransform(scrollYProgress, [0, 0.42], [0.25, 1]);
  const glowY = useTransform(scrollYProgress, [0, 1], [-40, 60]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-black py-12 sm:py-24 md:py-32 px-3.5 sm:px-6"
    >
      {/* Scroll-linked architectural bridge divider */}
      <m.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scaleX: bridgeScaleX }}
        className="mx-auto max-w-5xl h-px mb-10 sm:mb-16 bg-gradient-to-r from-transparent via-[#29d8ff]/45 to-transparent origin-center"
      />

      {/* Parallax ambient background glow */}
      <m.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: glowY }}
        className="pointer-events-none absolute left-1/2 top-10 -translate-x-1/2 h-[320px] sm:h-[520px] w-[320px] sm:w-[520px] rounded-full ambient-glow-purple"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <SectionHeading
          tag="About DevSyntix"
          title="Technology Meets Creativity."
          subtitle="DevSyntix is a premier technology enterprise specializing in custom software solutions, scalable SaaS development, and intelligent digital experiences engineered to help modern businesses grow."
        />

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6 mt-8 sm:mt-12 lg:mt-16">
          {stats.map((stat, index) => (
            <AppleStatCard
              key={stat.label}
              stat={stat}
              inView={inView}
              index={index}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
