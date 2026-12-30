"use client";

import { bookById } from "@/data/books.ts";
import { categoryById } from "@/data/categories.ts";
import { useLibraryStore } from "@/store/useLibraryStore";

/** Floating title label that follows the pointer over a hovered book. */
export const ShelfTooltip = () => {
  const hovered = useLibraryStore((state) => state.hovered);
  const book = hovered ? bookById[hovered.id] : null;
  if (!hovered || !book) return null;

  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-[calc(100%+18px)] animate-fade-in"
      style={{ left: hovered.x, top: hovered.y }}
    >
      <div className="glass rounded-lg border border-charcoal/10 px-3 py-2 text-center shadow-[0_12px_30px_-14px_rgba(0,0,0,0.45)]">
        <div className="max-w-[220px] truncate font-display text-[14px] font-semibold leading-tight">{book.title}</div>
        <div className="mt-0.5 text-[10px] tracking-[0.14em] text-charcoal/55 uppercase">
          {book.author} · {categoryById[book.category].shortName}
        </div>
      </div>
    </div>
  );
};
