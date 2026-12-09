"use client";

import { create } from "zustand";
import { books, booksByCategory } from "@/data/books.ts";
import type { Book, CategoryId, LightMode, ViewMode } from "@/types/book";

export type CategoryFilter = CategoryId | "all";
export type SelectionSource = "gallery" | "floating-shelf" | "library" | "keyboard" | "ui";

export type HoverState = { id: string; x: number; y: number } | null;

type LibraryState = {
  category: CategoryFilter;
  visibleBooks: Book[];
  selectedId: string;
  /** World-space point a selection animates out from (e.g. a book pulled off a shelf). */
  selectionOrigin: { id: string; position: [number, number, number]; source: SelectionSource } | null;
  mode: ViewMode;
  lightMode: LightMode;
  hovered: HoverState;
  previewOpen: boolean;
  flipped: boolean;
  ready: boolean;
  loadProgress: number;
  /** Horizontal pan offset of the camera along the library wall in shelf mode. */
  shelfPan: number;
  /** Library section the camera is focused on in shelf mode (null = overview). */
  shelfFocus: CategoryId | null;

  selectBook: (id: string, source?: SelectionSource, origin?: [number, number, number]) => void;
  step: (direction: 1 | -1) => void;
  setCategory: (category: CategoryFilter) => void;
  stepCategory: (direction: 1 | -1) => void;
  setMode: (mode: ViewMode) => void;
  toggleMode: () => void;
  setLightMode: (mode: LightMode) => void;
  cycleLightMode: () => void;
  setHovered: (hovered: HoverState) => void;
  setPreviewOpen: (open: boolean) => void;
  toggleFlip: () => void;
  setLoadProgress: (progress: number) => void;
  setReady: () => void;
  setShelfPan: (value: number) => void;
  setShelfFocus: (focus: CategoryId | null) => void;
};

const defaultBook = books.find((book) => book.featured && book.category === "science-fiction") ?? books[0];

const categoryOrder: CategoryFilter[] = [
  "all",
  "fiction",
  "non-fiction",
  "science-fiction",
  "fantasy",
  "mystery",
  "romance",
  "history",
  "biography",
  "business",
  "technology",
  "self-development",
  "children",
];

const lightOrder: LightMode[] = ["warm", "rgb", "off"];

export const useLibraryStore = create<LibraryState>((set, get) => ({
  category: "all",
  visibleBooks: books,
  selectedId: defaultBook.id,
  selectionOrigin: null,
  mode: "wall",
  lightMode: "warm",
  hovered: null,
  previewOpen: false,
  flipped: false,
  ready: false,
  loadProgress: 0,
  shelfPan: 0,
  shelfFocus: null,

  selectBook: (id, source = "ui", origin) => {
    const state = get();
    const book = books.find((entry) => entry.id === id);
    if (!book) return;
    const focusUpdate =
      state.mode === "shelf" && state.shelfFocus !== book.category ? { shelfFocus: book.category, shelfPan: 0 } : {};
    if (state.selectedId === id) {
      set(focusUpdate);
      return;
    }
    set({
      selectedId: id,
      flipped: false,
      selectionOrigin: origin ? { id, position: origin, source } : null,
      ...focusUpdate,
    });
  },

  step: (direction) => {
    const { visibleBooks, selectedId } = get();
    const index = visibleBooks.findIndex((book) => book.id === selectedId);
    const next = visibleBooks[(index + direction + visibleBooks.length) % visibleBooks.length];
    if (next) get().selectBook(next.id, "keyboard");
  },

  setCategory: (category) => {
    const visibleBooks = booksByCategory(category);
    const { selectedId } = get();
    const keepSelection = visibleBooks.some((book) => book.id === selectedId);
    const nextSelected = keepSelection
      ? selectedId
      : (visibleBooks.find((book) => book.featured) ?? visibleBooks[0]).id;
    set({
      category,
      visibleBooks,
      selectedId: nextSelected,
      flipped: keepSelection ? get().flipped : false,
      selectionOrigin: null,
      shelfFocus: category === "all" ? null : category,
      shelfPan: 0,
    });
  },

  stepCategory: (direction) => {
    const index = categoryOrder.indexOf(get().category);
    const next = categoryOrder[(index + direction + categoryOrder.length) % categoryOrder.length];
    get().setCategory(next);
  },

  setMode: (mode) => {
    if (mode === get().mode) return;
    const { category } = get();
    set({ mode, hovered: null, shelfFocus: category === "all" ? null : category, shelfPan: 0 });
  },
  toggleMode: () => get().setMode(get().mode === "wall" ? "shelf" : "wall"),

  setLightMode: (lightMode) => set({ lightMode }),
  cycleLightMode: () => {
    const index = lightOrder.indexOf(get().lightMode);
    set({ lightMode: lightOrder[(index + 1) % lightOrder.length] });
  },

  setHovered: (hovered) => set({ hovered }),
  setPreviewOpen: (previewOpen) => set({ previewOpen }),
  toggleFlip: () => set({ flipped: !get().flipped }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setReady: () => set({ ready: true, loadProgress: 1 }),
  setShelfPan: (shelfPan) => set({ shelfPan }),
  setShelfFocus: (shelfFocus) => set({ shelfFocus, shelfPan: 0 }),
}));

export { categoryOrder };

export const useSelectedBook = () =>
  useLibraryStore((state) => books.find((book) => book.id === state.selectedId) ?? books[0]);
