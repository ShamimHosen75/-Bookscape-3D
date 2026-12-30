import type { Quality } from "@/store/useSettingsStore";

/** Picks a starting render quality from simple device heuristics. */
export const detectQuality = (): Quality => {
  if (typeof window === "undefined") return "high";
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (small || cores <= 4 || memory <= 3) return coarse || small ? "low" : "medium";
  if (coarse) return "medium";
  return "high";
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouchDevice = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export const isCompactViewport = () => typeof window !== "undefined" && window.innerWidth < 768;
