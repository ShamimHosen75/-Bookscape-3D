"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { STRIP_COUNT, lightState, powerOnOrder } from "@/three/environment/lightState";
import type { LightMode } from "@/types/book";

/**
 * Drives the shelf lighting: a staggered, flickering power-on sweep, a smooth
 * fade into an RGB colour wave, and a cascading power-down.
 */
export const LightingController = () => {
  const lightMode = useLibraryStore((state) => state.lightMode);
  const ready = useLibraryStore((state) => state.ready);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const previous = useRef<LightMode>("off");

  useEffect(() => {
    if (!ready) return;
    timeline.current?.kill();
    const levels = lightState.levels;
    const from = previous.current;
    previous.current = lightMode;
    const order = powerOnOrder();
    const tl = gsap.timeline();
    timeline.current = tl;

    if (reducedMotion) {
      for (let i = 0; i < STRIP_COUNT; i += 1) levels[i] = lightMode === "off" ? 0 : 1;
      lightState.rgb = lightMode === "rgb" ? 1 : 0;
      return;
    }

    if (lightMode === "off") {
      order
        .slice()
        .reverse()
        .forEach((index, step) => {
          tl.to(levels, { [index]: 0, duration: 0.35, ease: "power2.in" }, step * 0.025);
        });
      tl.to(lightState, { rgb: 0, duration: 0.4 }, ">");
      return;
    }

    const targetRgb = lightMode === "rgb" ? 1 : 0;

    if (from === "off") {
      // Power-on sweep with a fluorescent-style flicker per strip.
      tl.set(lightState, { rgb: targetRgb });
      order.forEach((index, step) => {
        const at = 0.15 + step * 0.055;
        tl.to(levels, { [index]: 0.85, duration: 0.05, ease: "none" }, at)
          .to(levels, { [index]: 0.12, duration: 0.06, ease: "none" }, at + 0.06)
          .to(levels, { [index]: 0.7, duration: 0.04, ease: "none" }, at + 0.13)
          .to(levels, { [index]: 0.3, duration: 0.05, ease: "none" }, at + 0.18)
          .to(levels, { [index]: 1, duration: 0.35, ease: "power2.out" }, at + 0.24);
      });
      return;
    }

    // Warm ⇄ RGB: keep strips on, cross-fade the colour with a brief brightness pulse.
    for (let i = 0; i < STRIP_COUNT; i += 1) {
      tl.to(levels, { [i]: 1, duration: 0.3 }, 0);
    }
    tl.to(lightState, { rgb: targetRgb, duration: 1.4, ease: "power2.inOut" }, 0);
  }, [lightMode, ready, reducedMotion]);

  useEffect(
    () => () => {
      timeline.current?.kill();
    },
    [],
  );

  useFrame((_, delta) => {
    lightState.time += Math.min(delta, 0.1);
  });

  return null;
};
