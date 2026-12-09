"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useLibraryStore } from "@/store/useLibraryStore";

/** Spines on the progress shelf: [height %, colour]. They stand up as assets load. */
const SPINES: [number, string][] = [
  [78, "#202020"],
  [92, "#B68A58"],
  [70, "#D8D0C4"],
  [86, "#2F3A4A"],
  [100, "#B68A58"],
  [74, "#A5A5A5"],
  [90, "#202020"],
  [68, "#C9B8A3"],
  [84, "#8C3B2E"],
];

const WORD = "BOOKSCAPE";
const MIN_DURATION = 1700;

/**
 * Opening preloader for Shamim's BookScape.
 *
 * A charcoal-and-bronze book opens and riffles its pages while a row of
 * spines stands up on a shelf in step with real asset progress. When the
 * library is ready the screen itself opens like the covers of a book to
 * reveal the 3D reading room.
 */
export const LoadingScreen = () => {
  const progress = useLibraryStore((state) => state.loadProgress);
  const ready = useLibraryStore((state) => state.ready);
  const [gone, setGone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const mountedAt = useRef(0);
  const exiting = useRef(false);

  // Intro choreography.
  useLayoutEffect(() => {
    mountedAt.current = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced);
    if (reduced || !root.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".pl-book", { y: 24, opacity: 0, rotateX: 40, duration: 0.5 })
        .to(".pl-cover", { rotateY: -158, duration: 0.75, ease: "power2.inOut" }, "-=0.15")
        .from(".pl-script", { opacity: 0, y: 10, filter: "blur(6px)", duration: 0.45 }, "-=0.6")
        .from(".pl-letter", { opacity: 0, y: 14, rotateX: -70, stagger: 0.03, duration: 0.4 }, "-=0.35")
        .from(".pl-rule", { scaleX: 0, duration: 0.4 }, "-=0.3")
        .from(".pl-tagline", { opacity: 0, y: 6, duration: 0.35 }, "-=0.3")
        .from(".pl-shelf", { opacity: 0, duration: 0.3 }, "-=0.45");
    }, root);
    return () => ctx.revert();
  }, []);

  // Exit: once ready (and the intro has played), open the screen like a book.
  useEffect(() => {
    if (!ready || exiting.current) return;
    exiting.current = true;
    const wait = Math.max(0, MIN_DURATION - (performance.now() - mountedAt.current));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: gsap.Context | null = null;
    const timer = window.setTimeout(() => {
      if (!root.current) return;
      ctx = gsap.context(() => {
        if (reduced) {
          gsap.to(root.current, { opacity: 0, duration: 0.3, onComplete: () => setGone(true) });
          return;
        }
        const tl = gsap.timeline({ onComplete: () => setGone(true) });
        tl.to(".pl-cover", { rotateY: 0, duration: 0.35, ease: "power2.inOut" })
          .to(".pl-content", { opacity: 0, y: -12, scale: 0.97, duration: 0.35, ease: "power2.in" }, "-=0.15")
          .to(".pl-half-left", { rotateY: 92, duration: 0.85, ease: "power3.inOut" }, "-=0.1")
          .to(".pl-half-right", { rotateY: -92, duration: 0.85, ease: "power3.inOut" }, "<")
          .to(".pl-spine-glow", { opacity: 0, duration: 0.3 }, "<0.25");
      }, root);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [ready]);

  if (gone) return null;
  const percent = Math.round(progress * 100);
  const standing = Math.round(progress * SPINES.length);

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={ready ? "Library ready" : `Loading Shamim's BookScape, ${percent}%`}
      className="fixed inset-0 z-[60] overflow-hidden [perspective:2400px]"
    >
      {/* The two "covers" of the screen that swing open on exit */}
      <div className="pl-half-left absolute inset-y-0 left-0 w-[calc(50%+1px)] origin-left bg-ivory [backface-visibility:hidden]">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0,transparent_31px,rgba(32,32,32,0.025)_32px)]" />
        <div className="absolute inset-y-0 right-0 w-24 bg-[linear-gradient(90deg,transparent,rgba(32,32,32,0.07))]" />
      </div>
      <div className="pl-half-right absolute inset-y-0 right-0 w-[calc(50%+1px)] origin-right bg-ivory [backface-visibility:hidden]">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0,transparent_31px,rgba(32,32,32,0.025)_32px)]" />
        <div className="absolute inset-y-0 left-0 w-24 bg-[linear-gradient(270deg,transparent,rgba(32,32,32,0.07))]" />
      </div>
      <div className="pl-spine-glow pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[linear-gradient(180deg,transparent,rgba(182,138,88,0.4)_14%,transparent_34%,transparent_66%,rgba(182,138,88,0.4)_86%,transparent)]" />

      <div className="pl-content relative flex h-full flex-col items-center justify-center px-6">
        {/* Opening book */}
        <div className="[perspective:900px]">
          <div className="pl-book relative h-[128px] w-[96px] [transform-style:preserve-3d] [transform:rotateX(14deg)_rotateY(-8deg)] sm:h-[150px] sm:w-[112px]">
            {/* back board */}
            <div className="absolute inset-0 rounded-r-[4px] bg-charcoal shadow-[0_30px_50px_-24px_rgba(0,0,0,0.6)]" />
            {/* page block */}
            <div className="absolute top-[4px] right-[4px] bottom-[4px] left-[2px] rounded-r-[2px] bg-[#FBF8F1] bg-[repeating-linear-gradient(90deg,transparent_0,transparent_3px,rgba(120,105,80,0.08)_4px)]">
              <div className="absolute inset-x-4 top-6 space-y-1.5" aria-hidden="true">
                {[0.9, 0.7, 0.85, 0.6, 0.8].map((w, i) => (
                  <div key={i} className="h-[2px] rounded bg-charcoal/15" style={{ width: `${w * 100}%` }} />
                ))}
              </div>
            </div>
            {/* riffling pages */}
            {!reducedMotion
              ? [0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="absolute top-[4px] right-[4px] bottom-[4px] left-[2px] origin-left rounded-r-[2px] bg-[#F7F3EA] shadow-[inset_-10px_0_18px_-12px_rgba(0,0,0,0.25)] [backface-visibility:visible]"
                    style={{ animation: `pl-page 1.5s cubic-bezier(0.45,0,0.2,1) ${0.75 + i * 0.2}s infinite both` }}
                  />
                ))
              : null}
            {/* front cover */}
            <div
              className="pl-cover absolute inset-0 origin-left [transform-style:preserve-3d]"
              style={reducedMotion ? { transform: "rotateY(-158deg)" } : undefined}
            >
              {/* outside face */}
              <div className="absolute inset-0 rounded-r-[4px] bg-charcoal [backface-visibility:hidden]">
                <div className="absolute inset-[7px] rounded-[2px] border border-bronze/70" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-[34px] leading-none text-bronze italic sm:text-[40px]">SB</span>
                  <span className="mt-2 h-px w-8 bg-bronze/70" />
                </div>
                <div className="absolute inset-y-0 left-0 w-[7px] bg-[linear-gradient(90deg,rgba(0,0,0,0.5),rgba(255,255,255,0.08))]" />
              </div>
              {/* inside face: bronze endpaper with an ex-libris plate */}
              <div className="absolute inset-0 rounded-l-[4px] bg-charcoal p-[4px] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="flex h-full flex-col items-center justify-center rounded-[2px] bg-[#C9A57A] bg-[repeating-linear-gradient(45deg,rgba(32,32,32,0.06)_0,rgba(32,32,32,0.06)_1px,transparent_1px,transparent_6px)]">
                  <div className="rounded-[2px] border border-charcoal/25 bg-[#F7F3EA] px-2 py-1.5 text-center">
                    <div className="text-[5px] tracking-[0.3em] text-charcoal/60">EX LIBRIS</div>
                    <div className="font-display text-[9px] text-charcoal italic sm:text-[10px]">Shamim&rsquo;s</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wordmark */}
        <div className="mt-12 text-center sm:mt-14">
          <div className="pl-script font-display text-[30px] leading-none text-charcoal italic sm:text-[40px]">Shamim&rsquo;s</div>
          <div className="mt-3 flex justify-center [perspective:600px]" aria-hidden="true">
            {WORD.split("").map((letter, i) => (
              <span
                key={i}
                className={`pl-letter inline-block text-[20px] font-semibold text-charcoal sm:text-[26px] ${
                  i === WORD.length - 1 ? "" : "tracking-[0.42em] sm:tracking-[0.5em]"
                }`}
              >
                {letter}
              </span>
            ))}
          </div>
          <span className="sr-only">Shamim&rsquo;s BookScape</span>
          <div className="pl-rule mx-auto mt-5 h-px w-16 origin-center bg-bronze" />
          <div className="pl-tagline mt-4 font-display text-[13px] text-charcoal/55 italic sm:text-[14px]">
            Experience the World of Books.
          </div>
        </div>

        {/* Progress shelf: spines stand up as the library loads */}
        <div className="pl-shelf mt-12 flex flex-col items-center sm:mt-14">
          <div className="flex h-[46px] items-end gap-[5px]" aria-hidden="true">
            {SPINES.map(([height, color], i) => {
              const up = i < standing || ready;
              return (
                <span
                  key={i}
                  className="w-[9px] origin-bottom rounded-t-[1.5px] transition-all duration-500 ease-[var(--ease-premium)]"
                  style={{
                    height: `${height}%`,
                    background: color,
                    transform: up ? "rotate(0deg) scaleY(1)" : "rotate(-8deg) scaleY(0.22)",
                    opacity: up ? 1 : 0.28,
                    transitionDelay: `${i * 25}ms`,
                  }}
                />
              );
            })}
          </div>
          <div className="h-[3px] w-[132px] rounded-full bg-charcoal" />
          <div className="mt-1 h-[6px] w-[118px] rounded-b-full bg-[linear-gradient(180deg,rgba(182,138,88,0.35),transparent)]" />
          <div className="mt-4 text-[10px] tracking-[0.34em] text-charcoal/50 tabular-nums">
            {ready ? "OPENING THE LIBRARY" : `ARRANGING THE SHELVES · ${String(percent).padStart(2, "0")}%`}
          </div>
        </div>
      </div>
    </div>
  );
};
