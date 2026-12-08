"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { categoryById } from "@/data/categories.ts";
import { Rating } from "@/components/ui/Rating";
import { useLibraryStore, useSelectedBook } from "@/store/useLibraryStore";
import type { Book, CategoryId } from "@/types/book";
import { formatPrice } from "@/utils/format";

/** Original sample prose used for the static "look inside" preview. */
const OPENINGS: Record<CategoryId, string[]> = {
  fiction: [
    "The house remembered more than any of us did. It kept the shape of every argument in the creak of its stairs, and every reconciliation in the way the kitchen window caught the last of the light.",
    "That morning the sea was the colour of pewter, and I understood, the way you understand weather, that something was about to change.",
  ],
  "non-fiction": [
    "We rarely notice the spaces that shape our thinking. Yet the height of a ceiling, the width of a window and the quiet of a corridor all leave their mark on the ideas born inside them.",
    "This book is an attempt to pay attention: to the ordinary details that, examined closely, turn out to be extraordinary.",
  ],
  "science-fiction": [
    "The station turned once every ninety seconds, and with every turn the planet below slid across the observation glass like a slow blue thought.",
    "Nobody aboard had seen a sunrise in eleven years. Tonight, the instruments insisted, they would see two.",
  ],
  fantasy: [
    "In the old tongue there was no word for silence, only a word for the moment before a song begins. The forest had been holding that breath for a hundred years.",
    "She was nine when the river first answered her, and twelve when she learned what it wanted in return.",
  ],
  mystery: [
    "The clock in the hallway had stopped at seventeen minutes past two. Inspector Hale noted it, as he noted everything, and then noticed the thing that did not fit: it had been wound that morning.",
    "Everyone in the building had a reason to lie. The trick, as always, was finding the one person who had a reason to tell the truth.",
  ],
  romance: [
    "It started, as the best things do, with a mistake: the wrong umbrella, taken from the wrong stand, on the rainiest evening of the year.",
    "By the time she realised the handwriting on the envelope was his, she had already read the first line twice.",
  ],
  history: [
    "Long before the first maps were drawn, people carried the world in their heads: the turn of a river, the shape of a hill, the distance of a day's walk.",
    "To understand how empires rose, we must first understand the roads they travelled, and the ordinary people who walked them.",
  ],
  biography: [
    "She was born in a town with one printing press and two hundred opinions, and she would spend her life trying to give every one of them a page.",
    "The letters survive in a single cardboard box. Read in order, they tell the story of a life lived with unusual courage and unusual care.",
  ],
  business: [
    "Most companies do not fail because of a single bad decision. They fail slowly, through a thousand small choices made for the short term.",
    "This book is about the opposite: the patient habits that let good organisations compound their advantages over decades.",
  ],
  technology: [
    "Every tool we build quietly teaches us how to think. The question is never whether technology shapes us, but whether we shape it with intention.",
    "In the chapters that follow, we will take apart the machines we use every day and look closely at the human choices hidden inside them.",
  ],
  "self-development": [
    "Change rarely arrives as a thunderclap. More often it is the quiet decision, made again each morning, to begin.",
    "Before you turn the page, take one slow breath. That small pause is where this book really starts.",
  ],
  children: [
    "Once upon a very sleepy evening, when the stars were still yawning, a small friend looked up and wondered what the moon was dreaming about.",
    "And do you know what happened next? Turn the page and see!",
  ],
};

const Page = ({ children, side }: { children: React.ReactNode; side: "left" | "right" }) => (
  <div
    className={`relative flex h-full min-h-0 flex-col overflow-hidden bg-[#FBF8F1] px-6 py-8 sm:px-9 sm:py-10 ${
      side === "left"
        ? "rounded-l-md shadow-[inset_-28px_0_30px_-24px_rgba(0,0,0,0.25)]"
        : "rounded-r-md shadow-[inset_28px_0_30px_-24px_rgba(0,0,0,0.25)]"
    }`}
  >
    {children}
  </div>
);

const spreadsFor = (book: Book) => {
  const category = categoryById[book.category];
  const [first, second] = OPENINGS[book.category];
  return [
    {
      left: (
        <div className="flex h-full min-h-0 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={book.coverImage} alt={`Cover of ${book.title}`} className="h-full max-h-full w-auto rounded-[2px] object-contain shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]" />
        </div>
      ),
      right: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="eyebrow text-charcoal/45">{category.name}</div>
          <div className="mt-6 font-display text-[26px] leading-tight font-semibold text-balance sm:text-[32px]">{book.title}</div>
          <div className="mx-auto my-6 h-px w-12 bg-bronze" />
          <div className="text-[13px] tracking-[0.2em] text-charcoal/70 uppercase">{book.author}</div>
          <div className="mt-auto text-[10px] tracking-[0.4em] text-charcoal/40">SHAMIM’S BOOKSCAPE · {book.publicationYear}</div>
        </div>
      ),
    },
    {
      left: (
        <div className="flex h-full flex-col">
          <div className="eyebrow text-charcoal/40">Contents</div>
          <ol className="mt-6 space-y-3 font-display text-[15px]">
            {["The Beginning", "A Change in the Weather", "What the Light Revealed", "Crossings", "The Long Way Home"].map((chapter, i) => (
              <li key={chapter} className="flex items-baseline gap-3">
                <span className="w-5 text-[11px] text-charcoal/40 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 border-b border-dotted border-charcoal/20 pb-1">{chapter}</span>
                <span className="text-[11px] text-charcoal/40 tabular-nums">{1 + i * Math.round(book.pages / 6)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-auto text-[12px] leading-relaxed text-charcoal/55 italic">{book.description}</p>
        </div>
      ),
      right: (
        <div className="flex h-full flex-col">
          <div className="eyebrow text-bronze">Chapter One</div>
          <div className="mt-3 font-display text-[22px] font-semibold">The Beginning</div>
          <p className="mt-5 font-display text-[14px] leading-[1.75] text-charcoal/85 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[46px] first-letter:leading-[0.9] first-letter:font-semibold">
            {first}
          </p>
          <p className="mt-3 font-display text-[14px] leading-[1.75] text-charcoal/85">{second}</p>
          <div className="mt-auto text-center text-[10px] text-charcoal/40 tabular-nums">1</div>
        </div>
      ),
    },
    {
      left: (
        <div className="flex h-full flex-col">
          <p className="font-display text-[14px] leading-[1.75] text-charcoal/85">
            {first.split(". ").slice(0, 1).join(". ")}. The rest, as they say, is the story you are about to read, and it begins exactly where you are now: at the edge of a page, curious, waiting.
          </p>
          <div className="mt-auto text-center text-[10px] text-charcoal/40 tabular-nums">2</div>
        </div>
      ),
      right: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="eyebrow text-charcoal/45">End of preview</div>
          <div className="mt-5 font-display text-[22px] leading-snug">Continue reading in the library</div>
          <div className="mt-5">
            <Rating value={book.rating} size={14} />
          </div>
          <div className="mt-2 text-[13px] font-semibold tabular-nums">{formatPrice(book.price)}</div>
          <p className="mt-4 max-w-[220px] text-[11px] leading-relaxed text-charcoal/50">
            Sample edition for display only. Shamim’s BookScape is a virtual exhibition; no purchases take place.
          </p>
        </div>
      ),
    },
  ];
};

/** Static "look inside" preview: an open book with page-turn transitions. */
export const PreviewModal = () => {
  const open = useLibraryStore((state) => state.previewOpen);
  const setOpen = useLibraryStore((state) => state.setPreviewOpen);
  const book = useSelectedBook();
  const [spread, setSpread] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const spreads = spreadsFor(book);

  useEffect(() => {
    if (open) {
      setSpread(0);
      window.setTimeout(() => closeRef.current?.focus(), 50);
    }
  }, [open, book.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") turn(1);
      if (event.key === "ArrowLeft") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const turn = (dir: 1 | -1) => {
    setDirection(dir);
    setSpread((value) => Math.min(spreads.length - 1, Math.max(0, value + dir)));
  };

  if (!open) return null;
  const current = spreads[spread];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${book.title}`}
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-[#1b1916]/55 p-3 backdrop-blur-md sm:p-8"
      onClick={() => setOpen(false)}
    >
      <div className="relative w-full max-w-[980px] animate-rise-in" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between text-white">
          <div className="min-w-0">
            <div className="eyebrow text-white/60">Preview</div>
            <div className="truncate font-display text-[20px] sm:text-[24px]">{book.title}</div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close preview"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-charcoal focus-visible:outline-2 focus-visible:outline-bronze"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div className="relative [perspective:2200px]">
          <div className="absolute -inset-2 rounded-lg bg-[#3a342d] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]" style={{ backgroundColor: book.spineColor }} />
          <div className="relative grid h-[min(64vh,560px)] grid-cols-1 sm:grid-cols-2">
            <div className="hidden h-full min-h-0 sm:block">
              <Page side="left">
                <div key={`l-${spread}`} className="h-full animate-fade-in">
                  {current.left}
                </div>
              </Page>
            </div>
            <div className="h-full min-h-0 [transform-style:preserve-3d]">
              <Page side="right">
                <div
                  key={`r-${spread}`}
                  className="h-full"
                  style={{ animation: `${direction > 0 ? "page-turn-in" : "page-turn-back"} 800ms cubic-bezier(0.22,1,0.36,1) both`, transformOrigin: "left center" }}
                >
                  <div className="h-full sm:hidden">{spread === 0 ? current.left : current.right}</div>
                  <div className="hidden h-full sm:block">{current.right}</div>
                </div>
              </Page>
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.16),transparent)] sm:block" />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-4 text-white">
          <button
            type="button"
            onClick={() => turn(-1)}
            disabled={spread === 0}
            aria-label="Previous page"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/25 transition-all hover:bg-white hover:text-charcoal disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex gap-1.5">
            {spreads.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === spread ? "w-6 bg-white" : "w-1.5 bg-white/35"}`} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => turn(1)}
            disabled={spread === spreads.length - 1}
            aria-label="Next page"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/25 transition-all hover:bg-white hover:text-charcoal disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
