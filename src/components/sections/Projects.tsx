"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ExternalLink, Layers, ChevronDown } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  APPLE_EASE,
  SCROLL_VIEWPORT,
  getRevealTransition,
} from "@/lib/motion";
import { scrollToTarget } from "@/lib/scroll";

interface Project {
  title: string;
  category: string;
  description: string;
  technologies: string[];
  link: string;
  displayUrl: string;
  previewTitle: string;
  previewMeta: string;
  image: string;
  architecture: {
    label: string;
    detail: string;
  }[];
}

const projects: Project[] = [
  {
    title: "The Grand Estate",
    category: "Luxury Real Estate Platform",
    description:
      "A bespoke architectural showcase and digital sales platform engineered for The Grand Estate by DevSyntix Builder. Features high-performance interactive property exploration, responsive luxury typography, immersive visual galleries, and conversion-optimized lead capture for premium luxury villas in North Bangalore.",
    technologies: ["React", "Tailwind CSS", "Vite", "Luxury Real Estate", "Vercel"],
    link: "https://the-grand-estate.vercel.app/#home",
    displayUrl: "the-grand-estate.vercel.app",
    previewTitle: "Premium Villa Showcase",
    previewMeta: "Bangalore",
    image: "/projects/grand-estate.jpg",
    architecture: [
      { label: "01 Experience UI", detail: "Responsive villa gallery & editorial typography" },
      { label: "02 Conversion Core", detail: "Validated inquiry funnel & tour scheduling" },
      { label: "04 Edge Cloud", detail: "Global CDN asset caching on Vercel Edge" },
    ],
  },
  {
    title: "Resume-X",
    category: "AI ATS & Job Tracker SaaS",
    description:
      "An AI-powered ATS resume optimization platform and job application tracker engineered by DevSyntix. Features strict factual guardrails, 9-dimension ATS compatibility scoring with live before/after diffs, Kanban pipeline tracking, and 100% selectable A4 PDF & DOCX export.",
    technologies: [
      "React",
      "TypeScript",
      "AI ATS Rubric",
      "PDF & DOCX Export",
      "Cloudflare",
    ],
    link: "https://resumehelpx.online",
    displayUrl: "resumehelpx.online",
    previewTitle: "AI ATS Builder & Tracker",
    previewMeta: "SaaS Platform",
    image: "/projects/resumex.png",
    architecture: [
      { label: "01 Experience UI", detail: "Kanban pipeline + live before/after diff viewer" },
      { label: "02 Document Engine", detail: "Selectable A4 PDF & DOCX structured export" },
      { label: "03 AI Guardrails", detail: "9-dimension ATS scoring without hallucinations" },
    ],
  },
];

function ProjectShowcaseCard({
  project,
  index,
  reducedMotion,
}: {
  project: Project;
  index: number;
  reducedMotion: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [showSpecs, setShowSpecs] = useState(false);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  return (
    <m.div
      ref={cardRef}
      initial={reducedMotion ? false : { opacity: 0, y: 32, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={SCROLL_VIEWPORT}
      transition={getRevealTransition(index * 0.12, 0.6)}
      className="h-full"
    >
      <SpotlightCard className="h-full rounded-2xl sm:rounded-[32px] overflow-hidden group flex flex-col justify-between border border-white/10 hover:border-[#29d8ff]/40 transition-[border-color,box-shadow,transform] duration-300 shadow-[0_20px_50px_rgba(0,0,0,0.7)] hover:shadow-[0_25px_60px_rgba(41,216,255,0.15)]">
        {/* Clickable Spatial UI Mockup Preview with Scroll Parallax */}
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View live project: ${project.title}`}
          className="relative h-52 sm:h-72 md:h-96 p-3.5 sm:p-6 md:p-8 flex flex-col justify-between overflow-hidden bg-black block"
        >
          {/* Parallax Image Wrapper */}
          <m.div
            style={reducedMotion ? undefined : { y: imageParallaxY }}
            className="absolute inset-0 scale-[1.08]"
          >
            <Image
              src={project.image}
              alt={`${project.title} live website showcase`}
              fill
              decoding="async"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 640px"
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </m.div>

          {/* Dark Vignette & Gradient Overlays for Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/50 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />

          {/* Spatial glass pills on top */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold tracking-tight text-white bg-black/75 backdrop-blur-md border border-white/20 shadow-lg">
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-semibold tracking-tight text-[#30d158] bg-black/75 backdrop-blur-md border border-[#30d158]/40 shadow-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-[#30d158] animate-pulse" />
                Live Production
              </span>
            </div>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/75 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:scale-110 group-hover:border-[#29d8ff] group-hover:text-[#29d8ff] transition-[transform,border-color,color] duration-300 shadow-lg flex-shrink-0">
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>

          {/* Simulated Spatial App Glass Frame with Real URL */}
          <div className="relative z-10 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 shadow-2xl max-w-[240px] sm:max-w-sm group-hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
              <span className="w-2 h-2 rounded-full bg-[#ff453a]" />
              <span className="w-2 h-2 rounded-full bg-[#ffd60a]" />
              <span className="w-2 h-2 rounded-full bg-[#30d158]" />
              <span className="text-[10px] sm:text-[11px] font-mono text-white/90 ml-1 truncate">
                {project.displayUrl}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-[#29d8ff] font-medium pt-0.5 sm:pt-1">
              <span>{project.previewTitle}</span>
              <span className="text-white/60">{project.previewMeta}</span>
            </div>
          </div>
        </a>

        {/* Project Details */}
        <div className="p-4 sm:p-6 md:p-8 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2 sm:mb-3">
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-white hover:text-[#29d8ff] transition-colors"
              >
                {project.title}
              </a>
              <span className="text-[10px] sm:text-xs font-mono text-[#9898a2] bg-white/[0.04] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-white/10 flex-shrink-0">
                0{index + 1}
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#9898a2] mb-4 sm:mb-5">
              {project.description}
            </p>

            {/* Tech Pills */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium text-white/85 bg-white/[0.05] border border-white/10"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Expandable Architecture Breakdown + Live Action */}
          <div className="pt-3 border-t border-white/[0.08]">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-expanded={showSpecs}
                onClick={() => setShowSpecs((prev) => !prev)}
                className="ios-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-white/80 bg-white/[0.05] border border-white/12 hover:border-[#29d8ff]/40 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70"
              >
                <Layers aria-hidden="true" className="w-3.5 h-3.5 text-[#29d8ff]" />
                <span>Architecture Notes</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showSpecs ? "rotate-180 text-[#29d8ff]" : ""
                  }`}
                />
              </button>

              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#29d8ff] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]/70 rounded-full px-2 py-1"
              >
                <span>Open Live</span>
                <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
              </a>
            </div>

            <AnimatePresence initial={false}>
              {showSpecs && (
                <m.div
                  initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: APPLE_EASE }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-2">
                    {project.architecture.map((layer) => (
                      <div
                        key={layer.label}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-[11px] sm:text-xs bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2"
                      >
                        <span className="font-mono text-[#29d8ff] font-semibold">
                          {layer.label}
                        </span>
                        <span className="text-[#b8b8c2]">{layer.detail}</span>
                      </div>
                    ))}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </SpotlightCard>
    </m.div>
  );
}

export default function Projects() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="projects"
      className="relative overflow-hidden bg-black px-3.5 sm:px-6 py-12 sm:py-24 md:py-32"
    >
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] sm:h-[720px] w-[380px] sm:w-[720px] rounded-full ambient-glow-purple"
      />

      <div className="mx-auto max-w-7xl">
        <SectionHeading
          tag="Selected Work"
          title="Engineered to Inspire."
          subtitle="A showcase of mission-critical custom software development, enterprise web applications, and scalable digital solutions delivered by DevSyntix."
        />

        {/* Featured Project Showcase Grid */}
        <div
          className={`mt-7 sm:mt-12 lg:mt-16 ${
            projects.length === 1
              ? "max-w-3xl mx-auto"
              : "grid grid-cols-1 md:grid-cols-2 gap-6"
          }`}
        >
          {projects.map((project, index) => (
            <ProjectShowcaseCard
              key={project.title}
              project={project}
              index={index}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* View All Projects CTA */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={getRevealTransition(0.14, 0.5)}
          className="mt-8 sm:mt-16 text-center"
        >
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#contact");
            }}
            className="ios-btn inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold tracking-tight text-white/85 bg-white/[0.04] border border-white/10 hover:border-white/25 hover:text-white transition-all shadow-sm"
          >
            <span>Have a project in mind? Let&apos;s build together</span>
            <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#29d8ff]" />
          </a>
        </m.div>
      </div>
    </section>
  );
}
