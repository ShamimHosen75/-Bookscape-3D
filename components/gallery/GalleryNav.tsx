"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLibraryStore } from "@/store/useLibraryStore";

/** Arrow buttons, position counter and the "pull a book" hint for WALL mode. */
export const GalleryNav = () => {
  const mode = useLibraryStore((state) => state.mode);
  const visibleBooks = useLibraryStore((state) => state.visibleBooks);
  const selectedId = useLibraryStore((state) => state.selectedId);
  const step = useLibraryStore((state) => state.step);
  const index = visibleBooks.findIndex((book) => book.id === selectedId);
  const hidden = mode !== "wall";

  return (
    <div
      aria-hidden={hidden}
      className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ${hidden ? "opacity-0" : "opacity-100"}`}
    >
      <div className="absolute inset-x-3 top-[33%] flex justify-between sm:inset-x-6 md:top-[36%]">
        <button
          type="button"
          tabIndex={hidden ? -1 : 0}
          aria-label="Previous book"
          onClick={() => step(-1)}
          className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-charcoal/10 bg-white/60 text-charcoal/70 backdrop-blur transition-all hover:scale-105 hover:bg-white hover:text-charcoal focus-visible:outline-2 focus-visible:outline-bronze"
        >
          <ChevronLeft size={18} strokeWidth={1.6} />
        </button>
        <button
          type="button"
          tabIndex={hidden ? -1 : 0}
          aria-label="Next book"
          onClick={() => step(1)}
          className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-charcoal/10 bg-white/60 text-charcoal/70 backdrop-blur transition-all hover:scale-105 hover:bg-white hover:text-charcoal focus-visible:outline-2 focus-visible:outline-bronze"
        >
          <ChevronRight size={18} strokeWidth={1.6} />
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-[74px] flex flex-col items-center gap-1.5 sm:bottom-[86px] max-md:hidden">
        <div className="text-[11px] font-medium tracking-[0.3em] text-charcoal/45 tabular-nums">
          {String(index + 1).padStart(2, "0")} <span className="text-charcoal/25">/</span> {String(visibleBooks.length).padStart(2, "0")}
        </div>
        <div className="eyebrow text-[9px] text-charcoal/40">Pull a book from the shelf · drag or scroll to browse</div>
      </div>
    </div>
  );
};
