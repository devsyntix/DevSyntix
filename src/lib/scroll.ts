"use client";

export interface ScrollMetrics {
  scrollY: number;
  maxScroll: number;
  progress: number;
}

type ScrollListener = (metrics: ScrollMetrics) => void;
type ResizeListener = (metrics: ScrollMetrics) => void;

const scrollListeners = new Set<ScrollListener>();
const resizeListeners = new Set<ResizeListener>();

let cachedMaxScroll = 0;
let rafId: number | null = null;
let resizeObserver: ResizeObserver | null = null;
let isAttached = false;

function computeMaxScroll(): number {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return 0;
  }
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function getCurrentMetrics(): ScrollMetrics {
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
  const maxScroll = cachedMaxScroll;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  return { scrollY, maxScroll, progress };
}

function flushScroll() {
  rafId = null;
  const metrics = getCurrentMetrics();
  scrollListeners.forEach((listener) => listener(metrics));
}

function handleScrollEvent() {
  if (rafId === null) {
    rafId = window.requestAnimationFrame(flushScroll);
  }
}

function handleResizeEvent() {
  cachedMaxScroll = computeMaxScroll();
  const metrics = getCurrentMetrics();
  resizeListeners.forEach((listener) => listener(metrics));
  scrollListeners.forEach((listener) => listener(metrics));
}

function ensureAttached() {
  if (isAttached || typeof window === "undefined") return;
  isAttached = true;

  cachedMaxScroll = computeMaxScroll();

  window.addEventListener("scroll", handleScrollEvent, { passive: true });
  window.addEventListener("resize", handleResizeEvent, { passive: true });

  if (typeof ResizeObserver !== "undefined" && document.body) {
    resizeObserver = new ResizeObserver(() => {
      handleResizeEvent();
    });
    resizeObserver.observe(document.body);
  }
}

function cleanupIfUnused() {
  if (!isAttached || scrollListeners.size > 0 || resizeListeners.size > 0) {
    return;
  }
  isAttached = false;

  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }

  window.removeEventListener("scroll", handleScrollEvent);
  window.removeEventListener("resize", handleResizeEvent);

  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
}

/**
 * Subscribe to rAF-throttled scroll metrics without triggering layout reads during scroll.
 */
export function subscribeScroll(listener: ScrollListener): () => void {
  ensureAttached();
  scrollListeners.add(listener);
  listener(getCurrentMetrics());

  return () => {
    scrollListeners.delete(listener);
    cleanupIfUnused();
  };
}

/**
 * Subscribe to document layout/viewport size changes to refresh cached element offsets.
 */
export function subscribeLayoutResize(listener: ResizeListener): () => void {
  ensureAttached();
  resizeListeners.add(listener);
  listener(getCurrentMetrics());

  return () => {
    resizeListeners.delete(listener);
    cleanupIfUnused();
  };
}

/**
 * Compute an element's layout top relative to the document without relying on transforms.
 */
export function getDocumentTop(el: HTMLElement): number {
  let top = 0;
  let current: HTMLElement | null = el;
  while (current) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
}
