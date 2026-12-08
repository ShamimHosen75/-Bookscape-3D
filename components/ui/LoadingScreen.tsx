"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";
import { useLibraryStore } from "@/store/useLibraryStore";

/** Brand loading screen tied to real texture progress; fades away once the library is ready. */
export const LoadingScreen = () => {
  const progress = useLibraryStore((state) => state.loadProgress);
  const ready = useLibraryStore((state) => state.ready);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setGone(true), 1100);
    return () => window.clearTimeout(id);
  }, [ready]);

  if (gone) return null;
  const percent = Math.round(progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ready ? "Library ready" : `Loading library, ${percent}%`}
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-ivory transition-all duration-1000 ease-[var(--ease-premium)] ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className={`flex flex-col items-center transition-transform duration-1000 ease-[var(--ease-premium)] ${ready ? "-translate-y-3 scale-[0.98]" : ""}`}>
        <div className="flex items-end gap-[5px]" aria-hidden="true">
          {[0.62, 0.8, 0.7, 0.92, 0.66, 0.85].map((h, i) => (
            <span
              key={i}
              className="w-[9px] origin-bottom rounded-[1.5px] animate-rise-in"
              style={{
                height: `${h * 44}px`,
                background: ["#202020", "#B68A58", "#D8D0C4", "#202020", "#A5A5A5", "#B68A58"][i],
                animationDelay: `${i * 90}ms`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 h-[3px] w-[86px] rounded-full bg-charcoal" aria-hidden="true" />
        <div className="mt-8 font-display text-[22px] italic leading-none text-charcoal">Shamim&rsquo;s</div>
        <div className="mt-2 text-[17px] font-semibold tracking-[0.5em] text-charcoal">BOOKSCAPE</div>
        <div className="mt-2 font-display text-[13px] italic text-charcoal/55">Experience the World of Books.</div>
        <div className="mt-10 h-px w-[220px] overflow-hidden bg-charcoal/10">
          <div className="h-full bg-charcoal transition-[width] duration-300 ease-out" style={{ width: `${Math.max(4, percent)}%` }} />
        </div>
        <div className="mt-3 text-[10px] tracking-[0.3em] text-charcoal/45 tabular-nums">
          {ready ? "WELCOME" : `ARRANGING THE SHELVES · ${percent}%`}
        </div>
      </div>
      <LogoMark className="absolute bottom-8 h-6 w-6 opacity-30" />
    </div>
  );
};
