"use client";

import { useEffect, useRef } from "react";
import { categories } from "@/data/categories.ts";
import { books } from "@/data/books.ts";
import { useLibraryStore, type CategoryFilter } from "@/store/useLibraryStore";

const entries: { id: CategoryFilter; label: string; count: number }[] = [
  { id: "all", label: "All Books", count: books.length },
  ...categories.map((category) => ({
    id: category.id,
    label: category.name,
    count: books.filter((book) => book.category === category.id).length,
  })),
];

/** Horizontally scrollable section navigation, synced with wall and library. */
export const CategoryBar = () => {
  const active = useLibraryStore((state) => state.category);
  const setCategory = useLibraryStore((state) => state.setCategory);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = listRef.current?.querySelector<HTMLButtonElement>(`[data-category="${active}"]`);
    button?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  return (
    <nav
      aria-label="Book categories"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4 sm:pb-6"
    >
      <div
        ref={listRef}
        className="no-scrollbar mask-fade-x pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto px-6 py-1 lg:max-w-[980px]"
      >
        {entries.map((entry) => {
          const selected = entry.id === active;
          return (
            <button
              key={entry.id}
              type="button"
              data-category={entry.id}
              aria-pressed={selected}
              onClick={() => setCategory(entry.id)}
              className={`group flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-medium tracking-[0.08em] whitespace-nowrap transition-all duration-500 ease-[var(--ease-premium)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze ${
                selected
                  ? "border-charcoal bg-charcoal text-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)]"
                  : "border-charcoal/10 bg-white/75 text-charcoal/70 backdrop-blur-md hover:border-charcoal/30 hover:text-charcoal"
              }`}
            >
              {entry.label}
              <span className={`text-[10px] tabular-nums ${selected ? "text-bronze" : "text-charcoal/35"}`}>{entry.count}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
