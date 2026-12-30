"use client";

import { ArrowLeft, MoveHorizontal } from "lucide-react";
import { categoryById } from "@/data/categories.ts";
import { useLibraryStore } from "@/store/useLibraryStore";

/** Breadcrumb and hints shown while exploring the architectural library. */
export const ShelfHud = () => {
  const mode = useLibraryStore((state) => state.mode);
  const focus = useLibraryStore((state) => state.shelfFocus);
  const setShelfFocus = useLibraryStore((state) => state.setShelfFocus);
  const hidden = mode !== "shelf";

  return (
    <div
      aria-hidden={hidden}
      className={`pointer-events-none absolute inset-x-0 top-[76px] z-20 flex justify-center transition-all duration-700 ease-[var(--ease-premium)] sm:top-[86px] ${
        hidden ? "-translate-y-2 opacity-0" : "opacity-100"
      }`}
    >
      <div className="glass pointer-events-auto flex items-center gap-3 rounded-full border border-charcoal/10 py-1.5 pr-4 pl-1.5 text-[11px] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.4)]">
        {focus ? (
          <button
            type="button"
            tabIndex={hidden ? -1 : 0}
            onClick={() => setShelfFocus(null)}
            className="flex items-center gap-1.5 rounded-full bg-charcoal px-3 py-1.5 font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-black"
          >
            <ArrowLeft size={12} strokeWidth={2} /> Overview
          </button>
        ) : (
          <span className="rounded-full bg-charcoal px-3 py-1.5 font-semibold tracking-[0.14em] text-white uppercase">Library</span>
        )}
        <span className="font-medium tracking-[0.12em] text-charcoal/70 uppercase">
          {focus ? categoryById[focus].name : "All sections"}
        </span>
        <span className="hidden items-center gap-1.5 text-charcoal/45 sm:flex">
          <MoveHorizontal size={13} strokeWidth={1.6} /> drag to explore · click a book to pull it out
        </span>
      </div>
    </div>
  );
};
