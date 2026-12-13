"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { m } from "motion/react";
import BrandLogo from "@/components/ui/BrandLogo";
import { SPRING_SNAPPY } from "@/lib/motion";
import {
  getDocumentTop,
  scrollToTarget,
  setSmoothScrollLocked,
  subscribeLayoutResize,
  subscribeScroll,
} from "@/lib/scroll";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Tech", href: "#technologies" },
  { label: "Projects", href: "#projects" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const SECTION_IDS = [
  "home",
  "about",
  "services",
  "technologies",
  "projects",
  "faq",
  "contact",
] as const;

interface SectionOffset {
  id: string;
  top: number;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const scrolledRef = useRef(false);
  const activeSectionRef = useRef("home");
  const sectionOffsetsRef = useRef<SectionOffset[]>([]);

  useEffect(() => {
    const refreshSectionOffsets = () => {
      const offsets: SectionOffset[] = [];
      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (element) {
          offsets.push({ id, top: getDocumentTop(element) });
        }
      }
      sectionOffsetsRef.current = offsets;
    };

    refreshSectionOffsets();

    const unsubResize = subscribeLayoutResize(() => {
      refreshSectionOffsets();
    });

    const unsubScroll = subscribeScroll(({ scrollY }) => {
      const nextScrolled = scrollY > 25;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      let current = "home";
      const offsets = sectionOffsetsRef.current;
      for (let i = 0; i < offsets.length; i++) {
        if (offsets[i].top - scrollY <= 160) {
          current = offsets[i].id;
        }
      }

      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    });

    return () => {
      unsubResize();
      unsubScroll();
    };
  }, []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      setMobileMenuOpen(false);
      setSmoothScrollLocked(false);
      scrollToTarget(href);
    },
    []
  );

  useEffect(() => {
    setSmoothScrollLocked(mobileMenuOpen);
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      setSmoothScrollLocked(false);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const isCompact = scrolled && !mobileMenuOpen;

  return (
    <>
      {/* ── iOS 27 Floating Dynamic Island Bar (Expands at top, shrinks width on scroll) ── */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 sm:px-6 pt-4 sm:pt-5 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto flex items-center justify-between py-2.5 sm:py-3 rounded-full transition-[width,max-width,padding,gap,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isCompact
              ? "w-[88%] sm:w-[86%] lg:w-full max-w-[53rem] gap-2 sm:gap-3 px-3.5 sm:px-5 ios-island shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_1px_1.5px_rgba(255,255,255,0.3)] border border-white/20"
              : "w-full max-w-5xl gap-3 sm:gap-6 px-4 sm:px-6 bg-black/45 backdrop-blur-md border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.15)]"
          }`}
        >
          {/* DevSyntix Brand Mark */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "#home")}
            className="flex items-center gap-2 shrink-0 group transition-opacity hover:opacity-90 active:scale-95 duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] rounded-full"
          >
            <BrandLogo size="sm" preload />
          </a>

          {/* iOS 27 Segmented Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 p-1 rounded-full bg-white/[0.05] border border-white/[0.08]">
            {navLinks.map((link) => {
              const targetId = link.href.replace("#", "");
              const isActive = activeSection === targetId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative whitespace-nowrap py-1.5 text-xs xl:text-[13px] tracking-tight rounded-full transition-[padding,color,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] ${
                    isCompact ? "px-2.5 xl:px-3" : "px-3 xl:px-3.5"
                  } ${
                    isActive
                      ? "text-white font-semibold"
                      : "font-medium text-white/60 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {isActive && (
                    <m.span
                      layoutId="navActivePill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white/[0.14] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_2px_8px_rgba(0,0,0,0.4)] -z-10"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </div>

          {/* Right Action: Apple Intelligence "Let's Talk" Capsule + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, "#contact")}
              className={`hidden sm:inline-flex apple-intelligence-glow ios-btn group relative items-center gap-2 py-2 text-xs font-semibold tracking-tight text-white rounded-full bg-white/[0.08] border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_20px_rgba(41,216,255,0.25)] hover:bg-white/[0.14] transition-[padding,background-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff] ${
                isCompact ? "px-4" : "px-4 lg:px-5"
              }`}
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight
                aria-hidden="true"
                className="w-3.5 h-3.5 text-white/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              />
            </a>

            {/* Mobile & Tablet Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden ios-btn w-9 h-9 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white/90 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="w-4 h-4 text-[#29d8ff]" />
              ) : (
                <Menu aria-hidden="true" className="w-4 h-4" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* ── iOS 27 VisionOS / Control Center Sheet (Mobile & Tablet) ── */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto visible"
            : "opacity-0 pointer-events-none invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/75 transition-opacity ${
            mobileMenuOpen ? "backdrop-blur-xl" : ""
          }`}
          onClick={() => setMobileMenuOpen(false)}
        />

        <div
          className={`absolute top-20 inset-x-4 max-w-sm mx-auto p-6 rounded-[32px] ios-glass border border-white/20 shadow-[0_30px_70px_rgba(0,0,0,0.9),inset_0_1px_2px_rgba(255,255,255,0.3)] transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "scale-100 translate-y-0" : "scale-95 -translate-y-4"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <span className="text-xs font-semibold tracking-wider text-white/50 uppercase">
              DevSyntix Spatial Menu
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29d8ff]"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-1.5 py-4">
            {navLinks.map((link) => {
              const targetId = link.href.replace("#", "");
              const isActive = activeSection === targetId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`px-4 py-3 rounded-2xl text-base font-semibold tracking-tight transition-colors ${
                    isActive
                      ? "bg-white/[0.12] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] border border-white/15"
                      : "text-white/70 hover:text-white hover:bg-white/[0.05]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, "#contact")}
              className="apple-intelligence-glow ios-btn flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl font-semibold text-sm text-white bg-gradient-to-r from-[#0071e3] to-[#af52de] shadow-lg shadow-blue-500/25"
            >
              <span>Let&apos;s Talk</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
