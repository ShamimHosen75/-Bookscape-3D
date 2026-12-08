"use client";

import { BookOpen, Library, PanelTop, RotateCcw } from "lucide-react";
import { categoryById } from "@/data/categories.ts";
import { Rating } from "@/components/ui/Rating";
import { useLibraryStore, useSelectedBook } from "@/store/useLibraryStore";
import { formatPrice } from "@/utils/format";

/**
 * Editorial information panel for the selected book. Re-keyed on every
 * selection so it fades and slides in, and placed at the side so it never
 * covers the hero book.
 */
export const BookDetails = () => {
  const book = useSelectedBook();
  const mode = useLibraryStore((state) => state.mode);
  const flipped = useLibraryStore((state) => state.flipped);
  const setPreviewOpen = useLibraryStore((state) => state.setPreviewOpen);
  const toggleFlip = useLibraryStore((state) => state.toggleFlip);
  const setMode = useLibraryStore((state) => state.setMode);
  const setShelfFocus = useLibraryStore((state) => state.setShelfFocus);
  const category = categoryById[book.category];

  return (
    <section
      aria-live="polite"
      aria-label="Selected book"
      className={`pointer-events-none absolute z-20 transition-[top,bottom] duration-700 max-md:inset-x-3 max-md:bottom-[72px] md:left-8 md:w-[320px] lg:left-12 lg:w-[350px] ${
        mode === "wall" ? "md:bottom-[132px]" : "md:bottom-[84px]"
      }`}
    >
      <div
        key={`${book.id}-${mode}`}
        className={`pointer-events-auto animate-panel-in max-md:glass max-md:bg-[#FBF8F2]/90 max-md:rounded-2xl max-md:p-4 max-md:shadow-[0_10px_40px_-20px_rgba(0,0,0,0.35)] ${
          "md:bg-[#FBF8F2]/92 md:backdrop-blur-md md:rounded-2xl md:border md:border-charcoal/10 md:p-6 md:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.55)]"
        }`}
      >
        <div className="flex gap-4 md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={book.coverImage}
            alt=""
            width={64}
            height={96}
            className="h-[84px] w-[56px] shrink-0 rounded-[2px] object-cover shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] md:hidden"
          />
          <div className="min-w-0">
            <div className="eyebrow text-charcoal/55">{book.author}</div>
            <h1
              className={`mt-2 font-display text-[26px] leading-[1.02] font-semibold tracking-[-0.01em] text-balance text-charcoal md:mt-3 ${
                mode === "shelf" ? "md:text-[30px]" : "md:text-[34px] lg:text-[38px]"
              }`}
            >
              {book.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.16em] text-charcoal/55 uppercase">
              <span>{book.publicationYear}</span>
              <span className="h-2.5 w-px bg-charcoal/20" />
              <span>{category.name}</span>
              <span className="h-2.5 w-px bg-charcoal/20" />
              <span>{book.pages} pages</span>
            </div>
          </div>
        </div>

        <p className={`mt-4 line-clamp-2 text-[13px] leading-relaxed text-charcoal/70 md:max-w-[320px] ${mode === "shelf" ? "" : "md:line-clamp-4"}`}>{book.description}</p>

        <div className="mt-4 flex items-center gap-4">
          <Rating value={book.rating} />
          <span className="h-3 w-px bg-charcoal/15" />
          <span className="text-[13px] font-semibold tabular-nums">{formatPrice(book.price)}</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="group inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] text-white uppercase transition-all duration-300 hover:bg-black hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
          >
            <BookOpen size={14} strokeWidth={1.8} className="transition-transform duration-300 group-hover:-rotate-6" />
            Preview
          </button>
          {mode === "wall" ? (
            <button
              type="button"
              onClick={toggleFlip}
              aria-pressed={flipped}
              aria-label={flipped ? "Show front cover" : "Show back cover"}
              className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white/70 px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-charcoal/80 uppercase transition-colors hover:border-charcoal/40 hover:text-charcoal"
            >
              <RotateCcw size={13} strokeWidth={1.8} />
              {flipped ? "Front" : "Flip"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              if (mode === "shelf") {
                setMode("wall");
                return;
              }
              setMode("shelf");
              setShelfFocus(book.category);
            }}
            aria-label={mode === "wall" ? "Find this book in the library" : "Show this book on the wall"}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white/70 px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-charcoal/80 uppercase transition-colors hover:border-charcoal/40 hover:text-charcoal max-sm:hidden"
          >
            {mode === "wall" ? <Library size={13} strokeWidth={1.8} /> : <PanelTop size={13} strokeWidth={1.8} />}
            {mode === "wall" ? "Library" : "Wall"}
          </button>
        </div>
      </div>
    </section>
  );
};
