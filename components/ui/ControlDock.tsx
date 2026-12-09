"use client";

import { useState } from "react";
import { Keyboard, Lightbulb, LightbulbOff, Maximize2, Minimize2, Palette } from "lucide-react";
import { useLibraryStore } from "@/store/useLibraryStore";
import type { LightMode } from "@/types/book";
import { IconButton } from "./IconButton";

const LIGHTS: { mode: LightMode; label: string; icon: typeof Lightbulb }[] = [
  { mode: "off", label: "Shelf lights off", icon: LightbulbOff },
  { mode: "warm", label: "Warm shelf lights", icon: Lightbulb },
  { mode: "rgb", label: "RGB shelf lights", icon: Palette },
];

const SHORTCUTS: [string, string][] = [
  ["← →", "Browse books"],
  ["↑ ↓", "Change category"],
  ["Enter", "Preview book"],
  ["W / S", "Wall / Shelf view"],
  ["B", "Flip book"],
  ["L", "Cycle lights"],
  ["F", "Fullscreen"],
  ["Esc", "Close / overview"],
];

type Props = { isFullscreen: boolean; onToggleFullscreen: () => void; fullscreenSupported: boolean };

/** Bottom-right controls: shelf lighting switch, fullscreen and shortcuts. */
export const ControlDock = ({ isFullscreen, onToggleFullscreen, fullscreenSupported }: Props) => {
  const lightMode = useLibraryStore((state) => state.lightMode);
  const setLightMode = useLibraryStore((state) => state.setLightMode);
  const [showKeys, setShowKeys] = useState(false);

  return (
    <div className="pointer-events-none absolute right-4 z-30 flex flex-col items-end gap-2 max-md:top-[68px] md:bottom-[84px] sm:right-8 lg:right-12">
      {showKeys ? (
        <div className="glass pointer-events-auto animate-rise-in rounded-2xl border border-charcoal/10 p-4 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.4)] max-md:hidden">
          <div className="eyebrow mb-3 text-charcoal/50">Keyboard</div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[12px]">
            {SHORTCUTS.map(([key, label]) => (
              <div key={key} className="contents">
                <dt>
                  <kbd className="rounded border border-charcoal/15 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">{key}</kbd>
                </dt>
                <dd className="text-charcoal/70">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      <div className="pointer-events-auto flex items-center gap-2 max-md:flex-col">
        <div
          role="radiogroup"
          aria-label="Shelf lighting"
          className="glass flex items-center gap-1 rounded-full border border-charcoal/10 p-1 max-md:flex-col"
        >
          {LIGHTS.map(({ mode, label, icon: Icon }) => {
            const active = lightMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={label}
                title={label}
                onClick={() => setLightMode(mode)}
                className={`relative grid h-8 w-8 place-items-center rounded-full transition-all duration-500 ease-[var(--ease-premium)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-bronze ${
                  active ? "bg-charcoal text-white" : "text-charcoal/60 hover:bg-white hover:text-charcoal"
                }`}
              >
                {mode === "rgb" && active ? (
                  <span className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(#ff5f6d,#ffc371,#7cff6b,#4fd1ff,#a66bff,#ff5f6d)] opacity-90 [animation-duration:4s]" />
                ) : null}
                <Icon size={15} strokeWidth={1.7} className="relative" />
              </button>
            );
          })}
        </div>
        <IconButton label="Keyboard shortcuts" active={showKeys} onClick={() => setShowKeys((value) => !value)} className="max-md:hidden">
          <Keyboard size={15} strokeWidth={1.6} />
        </IconButton>
        {fullscreenSupported ? (
          <IconButton label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={onToggleFullscreen}>
            {isFullscreen ? <Minimize2 size={15} strokeWidth={1.6} /> : <Maximize2 size={15} strokeWidth={1.6} />}
          </IconButton>
        ) : null}
      </div>
    </div>
  );
};
