"use client";

import { Bell, CloudSun } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useClock } from "@/hooks/useClock";
import { useLibraryStore } from "@/store/useLibraryStore";
import { formatDate, formatTime } from "@/utils/format";
import type { ViewMode } from "@/types/book";

const ModeToggle = () => {
  const mode = useLibraryStore((state) => state.mode);
  const setMode = useLibraryStore((state) => state.setMode);
  const options: { value: ViewMode; label: string }[] = [
    { value: "wall", label: "Wall" },
    { value: "shelf", label: "Shelf" },
  ];

  return (
    <div role="radiogroup" aria-label="View mode" className="relative flex rounded-[3px] border border-charcoal/80 bg-white p-[2px]">
      <span
        aria-hidden="true"
        className="absolute top-[2px] bottom-[2px] w-[calc(50%-2px)] rounded-[2px] bg-charcoal transition-transform duration-500 ease-[var(--ease-premium)]"
        style={{ transform: mode === "wall" ? "translateX(0)" : "translateX(100%)" }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={mode === option.value}
          onClick={() => setMode(option.value)}
          className={`relative z-10 w-[68px] py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze sm:w-[78px] ${
            mode === option.value ? "text-white" : "text-charcoal/70 hover:text-charcoal"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

/** Minimal, unobtrusive header inspired by the primary reference. */
export const Header = () => {
  const now = useClock();

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 bg-[linear-gradient(180deg,rgba(246,241,233,0.94)_0%,rgba(246,241,233,0.7)_55%,rgba(246,241,233,0)_100%)] px-4 pt-4 pb-8 sm:px-8 sm:pt-6 sm:pb-10 lg:px-12">
      <div className="flex items-center justify-between gap-3">
        <div className="pointer-events-auto flex min-w-0 items-center gap-5">
          <div className="hidden sm:block">
            <Logo />
          </div>
          <div className="sm:hidden">
            <Logo compact />
          </div>
          <span className="hidden h-7 w-px bg-charcoal/12 xl:block" />
          <div className="hidden leading-tight xl:block">
            <div className="text-[12px] font-medium text-charcoal">Guest Reader</div>
            <div className="text-[10px] tracking-wide text-charcoal/50">Reading Room · Level 1</div>
          </div>
        </div>

        <div className="pointer-events-auto absolute left-1/2 top-4 -translate-x-1/2 sm:top-6 max-sm:static max-sm:translate-x-0">
          <ModeToggle />
        </div>

        <div className="pointer-events-auto hidden items-center gap-5 md:flex">
          <div className="flex items-center gap-2.5">
            <CloudSun size={18} strokeWidth={1.4} className="text-charcoal/70" />
            <div className="leading-tight">
              <div className="text-[13px] font-medium tabular-nums">18°C</div>
              <div className="text-[10px] text-charcoal/50">Soft daylight</div>
            </div>
          </div>
          <span className="h-7 w-px bg-charcoal/12" />
          <div className="min-w-[112px] leading-tight" suppressHydrationWarning>
            <div className="text-[13px] font-semibold tabular-nums">{now ? formatTime(now) : "--:--"}</div>
            <div className="text-[10px] text-charcoal/50">{now ? formatDate(now) : " "}</div>
          </div>
          <span className="h-7 w-px bg-charcoal/12" />
          <button
            type="button"
            aria-label="Notifications (decorative)"
            className="relative grid h-8 w-8 place-items-center rounded-full text-charcoal/70 transition-colors hover:bg-white/70 hover:text-charcoal"
          >
            <Bell size={16} strokeWidth={1.5} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-bronze" />
          </button>
        </div>
      </div>
    </header>
  );
};
