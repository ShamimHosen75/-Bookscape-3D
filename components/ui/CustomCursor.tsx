"use client";

import { useEffect, useRef } from "react";

/**
 * A soft ring cursor over the 3D scene that grows on interactive books.
 * Only enabled for fine pointers and when motion is allowed.
 */
export const CustomCursor = () => {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    document.body.classList.add("has-custom-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let frame = 0;
    let overScene = false;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      overScene = Boolean((event.target as HTMLElement | null)?.closest?.(".scene-surface"));
    };
    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      const kind = document.body.dataset.cursor ?? "default";
      const scale = kind === "pointer" ? 1.9 : kind === "grab" || kind === "grabbing" ? 2.3 : 1;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${kind === "grabbing" ? 1.8 : scale})`;
        ring.current.style.opacity = overScene ? "1" : "0";
        ring.current.dataset.kind = kind;
      }
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        dot.current.style.opacity = overScene ? "1" : "0";
      }
      frame = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[70] h-7 w-7 rounded-full border border-charcoal/60 opacity-0 transition-[opacity,background-color,border-color] duration-300 data-[kind=grab]:border-bronze data-[kind=grabbing]:border-bronze data-[kind=pointer]:border-charcoal/30 data-[kind=pointer]:bg-charcoal/5"
        style={{ willChange: "transform" }}
      />
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[70] h-1.5 w-1.5 rounded-full bg-charcoal opacity-0"
        style={{ willChange: "transform" }}
      />
    </>
  );
};
