export const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

export const SCROLL_VIEWPORT = {
  once: true,
  amount: 0.12,
  margin: "0px 0px -48px 0px",
} as const;

export const SCROLL_VIEWPORT_TIGHT = {
  once: true,
  amount: 0.08,
  margin: "0px 0px -32px 0px",
} as const;

export function getRevealTransition(delay = 0, duration = 0.55) {
  return {
    duration,
    delay,
    ease: APPLE_EASE,
  };
}
