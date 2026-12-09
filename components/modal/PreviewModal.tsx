"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { categoryById } from "@/data/categories.ts";
import { Rating } from "@/components/ui/Rating";
import { useLibraryStore, useSelectedBook } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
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

type Phase = "closed" | "open" | "closing";
type Flip = { dir: 1 | -1; from: number; to: number };

const OPEN_MS = 1100;
const FLIP_MS = 760;
const CLOSE_MS = 700;
const EASE = "cubic-bezier(0.65,0,0.25,1)";

/**
 * The reader: a closed book appears, its cover swings open across the spine,
 * and every page turn is a real leaf flipping over (front = this page,
 * back = the next one). Closing reverses it.
 */
export const PreviewModal = () => {
  const open = useLibraryStore((state) => state.previewOpen);
  const setOpen = useLibraryStore((state) => state.setPreviewOpen);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const book = useSelectedBook();
  const [spread, setSpread] = useState(0);
  const [phase, setPhase] = useState<Phase>("closed");
  const [coverGone, setCoverGone] = useState(false);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [flipAngle, setFlipAngle] = useState(0);
  const [wide, setWide] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const spreads = spreadsFor(book);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Opening sequence: show the closed book, then swing the cover open.
  useEffect(() => {
    if (!open) return;
    setSpread(0);
    setFlip(null);
    setPhase("closed");
    setCoverGone(false);
    window.setTimeout(() => closeRef.current?.focus(), 50);
    const pending = timers.current;
    let inner = 0;
    const raf = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setPhase("open");
        // Fallback only: the cover normally leaves on its own transitionend.
        pending.push(window.setTimeout(() => setCoverGone(true), reducedMotion ? 0 : OPEN_MS + 400));
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(inner);
      pending.forEach(window.clearTimeout);
      timers.current = [];
    };
  }, [open, book.id, reducedMotion]);

  const close = () => {
    if (phase === "closing") return;
    if (reducedMotion) {
      setOpen(false);
      return;
    }
    setFlip(null);
    setCoverGone(false);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase("closing");
        later(() => setOpen(false), CLOSE_MS + 400);
      }),
    );
  };

  const turn = (dir: 1 | -1) => {
    if (flip || phase !== "open") return;
    const to = spread + dir;
    if (to < 0 || to >= spreads.length) return;
    if (!wide || reducedMotion) {
      setSpread(to);
      return;
    }
    setFlip({ dir, from: spread, to });
    setFlipAngle(0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setFlipAngle(dir > 0 ? -180 : 180);
        // Fallback only: the leaf normally settles on its own transitionend.
        later(finishFlip, FLIP_MS + 400);
      }),
    );
  };

  const finishFlip = () => {
    setFlip((active) => {
      if (active) setSpread(active.to);
      return null;
    });
    setFlipAngle(0);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") turn(1);
      if (event.key === "ArrowLeft") turn(-1);
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open) return null;

  const current = spreads[spread];
  // While a leaf flips forward the right page already shows the next spread; backward, the left one does.
  const leftContent = flip && flip.dir < 0 ? spreads[flip.to].left : current.left;
  const rightContent = flip && flip.dir > 0 ? spreads[flip.to].right : current.right;
  const isOpen = phase === "open";
  const coverAngle = isOpen ? -180 : 0;
  const motion = reducedMotion ? "none" : undefined;
  // A closed book sits centred: shift the spread left by a quarter so the cover is in the middle.
  const shift = wide && !isOpen ? "-25%" : "0%";
  const bookTransition = motion ?? `transform ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Reading ${book.title}`}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#15120f]/70 p-3 backdrop-blur-md transition-opacity duration-500 sm:p-8 ${
        phase === "closing" ? "opacity-0 delay-300" : "animate-fade-in"
      }`}
      onClick={close}
    >
      <div className="relative w-full max-w-[980px]" onClick={(event) => event.stopPropagation()}>
        <div
          className={`mb-4 flex items-center justify-between text-white transition-all duration-700 ${
            isOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <div className="min-w-0">
            <div className="eyebrow text-[#C9A57A]">Now reading</div>
            <div className="truncate font-display text-[20px] sm:text-[24px]">
              {book.title} <span className="text-white/45 italic">· {book.author}</span>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close book"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-charcoal focus-visible:outline-2 focus-visible:outline-bronze"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div className="relative [perspective:2600px]">
          <div
            className="relative h-[min(66vh,580px)] [transform-style:preserve-3d]"
            style={{
              transform: `translateX(${shift}) rotateX(${isOpen ? 0 : 8}deg) scale(${isOpen ? 1 : 0.92})`,
              transition: bookTransition,
              animation: reducedMotion ? undefined : "rise-in 700ms var(--ease-premium) both",
            }}
          >
            {/* Boards behind the pages, in the book's own colour */}
            <div
              className={`absolute -inset-2 rounded-lg shadow-[0_50px_100px_-30px_rgba(0,0,0,0.85)] transition-opacity duration-500 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundColor: book.spineColor }}
            />
            <div className="relative grid h-full grid-cols-1 sm:grid-cols-2">
              <div
                className={`hidden h-full min-h-0 transition-opacity duration-300 sm:block ${isOpen ? "opacity-100 delay-200" : "opacity-0"}`}
              >
                <Page side="left">
                  <div className="h-full">{leftContent}</div>
                </Page>
              </div>
              <div className="h-full min-h-0">
                <Page side="right">
                  {wide ? (
                    <div className="h-full">{rightContent}</div>
                  ) : (
                    <div
                      key={`m-${spread}`}
                      className="h-full"
                      style={{ animation: reducedMotion ? undefined : "page-turn-in 700ms cubic-bezier(0.22,1,0.36,1) both", transformOrigin: "left center" }}
                    >
                      {spread === 0 ? current.left : current.right}
                    </div>
                  )}
                </Page>
              </div>
              <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.2),transparent)] sm:block" />
            </div>

            {/* The turning leaf */}
            {flip ? (
              <div
                className={`absolute inset-y-0 w-1/2 [transform-style:preserve-3d] ${flip.dir > 0 ? "left-1/2 origin-left" : "left-0 origin-right"}`}
                style={{ transform: `rotateY(${flipAngle}deg)`, transition: `transform ${FLIP_MS}ms ${EASE}`, zIndex: 5 }}
                onTransitionEnd={(event) => {
                  if (event.target === event.currentTarget && event.propertyName === "transform" && flipAngle !== 0) finishFlip();
                }}
              >
                <div className="absolute inset-0 [backface-visibility:hidden]">
                  <Page side={flip.dir > 0 ? "right" : "left"}>
                    <div className="h-full">{flip.dir > 0 ? spreads[flip.from].right : spreads[flip.from].left}</div>
                  </Page>
                </div>
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <Page side={flip.dir > 0 ? "left" : "right"}>
                    <div className="h-full">{flip.dir > 0 ? spreads[flip.to].left : spreads[flip.to].right}</div>
                  </Page>
                </div>
                {/* shading that peaks as the leaf stands upright */}
                <div
                  className="pointer-events-none absolute inset-0 bg-black"
                  style={{ opacity: flipAngle === 0 ? 0 : 0.12, transition: `opacity ${FLIP_MS / 2}ms ease-out` }}
                />
              </div>
            ) : null}

            {/* Front cover: closed at first, swings open across the spine */}
            {!coverGone ? (
              <div
                className="absolute inset-y-0 left-0 w-full origin-left [transform-style:preserve-3d] sm:left-1/2 sm:w-1/2"
                style={{ transform: `rotateY(${coverAngle}deg)`, transition: motion ?? `transform ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`, zIndex: 10 }}
                onTransitionEnd={(event) => {
                  if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
                  if (phase === "open") setCoverGone(true);
                  if (phase === "closing") setOpen(false);
                }}
              >
                <div className="absolute inset-0 overflow-hidden rounded-r-md bg-charcoal shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] [backface-visibility:hidden]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={book.coverImage} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-y-0 left-0 w-4 bg-[linear-gradient(90deg,rgba(0,0,0,0.45),transparent)]" />
                </div>
                <div
                  className="absolute inset-0 flex items-center justify-center rounded-l-md p-3 [backface-visibility:hidden] [transform:rotateY(180deg)]"
                  style={{ backgroundColor: book.spineColor }}
                >
                  <div className="grid h-full w-full place-items-center rounded-[3px] bg-[#C9A57A] bg-[repeating-linear-gradient(45deg,rgba(32,32,32,0.07)_0,rgba(32,32,32,0.07)_1px,transparent_1px,transparent_7px)]">
                    <div className="rounded-[3px] border border-charcoal/25 bg-[#F7F3EA] px-6 py-4 text-center shadow-sm">
                      <div className="text-[9px] tracking-[0.35em] text-charcoal/55">EX LIBRIS</div>
                      <div className="mt-1 font-display text-[20px] text-charcoal italic">Shamim&rsquo;s</div>
                      <div className="text-[9px] tracking-[0.3em] text-charcoal/55">BOOKSCAPE</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div
          className={`mt-5 flex items-center justify-center gap-4 text-white transition-all duration-700 ${
            isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => turn(-1)}
            disabled={spread === 0 || !!flip}
            aria-label="Previous page"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/25 transition-all hover:bg-white hover:text-charcoal disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex gap-1.5">
            {spreads.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === (flip ? flip.to : spread) ? "w-6 bg-white" : "w-1.5 bg-white/35"}`} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => turn(1)}
            disabled={spread === spreads.length - 1 || !!flip}
            aria-label="Next page"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/25 transition-all hover:bg-white hover:text-charcoal disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className={`mt-3 hidden text-center text-[11px] tracking-[0.2em] sm:block text-white/40 uppercase transition-opacity duration-700 ${isOpen ? "opacity-100" : "opacity-0"}`}>
          ← → to turn pages · Esc to close
        </div>
      </div>
    </div>
  );
};
