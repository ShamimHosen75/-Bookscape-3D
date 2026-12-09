import { books } from "@/data/books.ts";
import type { Book } from "@/types/book";
import { LIBRARY, LIBRARY_CELLS, SHELF_BOOK_SCALE, type LibraryCell } from "@/three/scene/layout";
import { seeded } from "@/utils/math";

/**
 * Procedurally (but deterministically) dresses every compartment of the
 * architectural library: catalogue books, decorative filler books rendered
 * through a single InstancedMesh, lying stacks, bookends and ceramics.
 */

export const FILLER_COLORS = [
  "#2F3A4A", "#8C3B2E", "#D8D0C4", "#3E5C4A", "#B68A58", "#EDE7DC", "#202020",
  "#6B4A2B", "#A5A5A5", "#C9B8A3", "#24364F", "#7A2E3A", "#5E6B5A", "#C26A3D",
  "#E6D3B3", "#3B3E5C",
];

export type FillerInstance = {
  position: [number, number, number];
  size: [number, number, number];
  rotationZ: number;
  color: string;
};

export type CatalogPlacement = {
  book: Book;
  cell: LibraryCell;
  position: [number, number, number];
  rotationZ: number;
};

export type DecorItem = {
  kind: "vase" | "bowl" | "sphere" | "bookend" | "frame";
  position: [number, number, number];
  scale: number;
  color: string;
};

export type LibraryLayout = {
  fillers: FillerInstance[];
  catalog: CatalogPlacement[];
  decor: DecorItem[];
};

const FRONT_INSET = 0.04;
const DECOR_COLORS = ["#F7F7F5", "#202020", "#B68A58", "#C9B8A3", "#8E8B86"];

const addFiller = (
  list: FillerInstance[],
  random: () => number,
  x: number,
  floorY: number,
  maxHeight: number,
  zFront: number,
) => {
  const thickness = 0.026 + random() * 0.04;
  const height = Math.min(maxHeight, 0.28 + random() * 0.2);
  const depth = 0.17 + random() * 0.08;
  list.push({
    position: [x + thickness / 2, floorY + height / 2, zFront - depth / 2],
    size: [thickness, height, depth],
    rotationZ: 0,
    color: FILLER_COLORS[Math.floor(random() * FILLER_COLORS.length)],
  });
  return thickness + 0.003 + random() * 0.004;
};

const addStack = (list: FillerInstance[], random: () => number, x: number, floorY: number, zFront: number) => {
  const count = 3 + Math.floor(random() * 3);
  let y = floorY;
  const width = 0.24 + random() * 0.06;
  for (let i = 0; i < count; i += 1) {
    const thickness = 0.025 + random() * 0.025;
    const w = width - random() * 0.05;
    list.push({
      position: [x + width / 2 + (random() - 0.5) * 0.02, y + thickness / 2, zFront - 0.12],
      size: [w, thickness, 0.18 + random() * 0.04],
      rotationZ: 0,
      color: FILLER_COLORS[Math.floor(random() * FILLER_COLORS.length)],
    });
    y += thickness;
  }
  return { width: width + 0.04, top: y };
};

const buildLayout = (): LibraryLayout => {
  const fillers: FillerInstance[] = [];
  const catalog: CatalogPlacement[] = [];
  const decor: DecorItem[] = [];
  const zFront = LIBRARY.depth / 2 - FRONT_INSET;

  LIBRARY_CELLS.forEach((cell, cellIndex) => {
    const random = seeded(cellIndex * 977 + 31);
    const left = cell.x - cell.width / 2 + 0.05;
    const right = cell.x + cell.width / 2 - 0.05;
    const maxHeight = cell.height - 0.08;
    let cursor = left;

    if (cell.categoryId) {
      const sectionBooks = books.filter((book) => book.category === cell.categoryId);
      // A few filler books, the catalogue section, then décor.
      const leadFillers = 2 + Math.floor(random() * 3);
      for (let i = 0; i < leadFillers; i += 1) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
      cursor += 0.01;
      sectionBooks.forEach((book) => {
        const thickness = book.dimensions.depth * SHELF_BOOK_SCALE;
        const height = book.dimensions.height * SHELF_BOOK_SCALE;
        const coverWidth = book.dimensions.width * SHELF_BOOK_SCALE;
        catalog.push({
          book,
          cell,
          position: [cursor + thickness / 2, cell.floorY + height / 2, zFront - coverWidth / 2 + 0.012],
          rotationZ: 0,
        });
        cursor += thickness + 0.004;
      });
      cursor += 0.01;
      const space = right - cursor;
      const trailing = Math.max(0, Math.floor((space - 0.26) / 0.05));
      for (let i = 0; i < trailing; i += 1) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
      if (right - cursor > 0.12) {
        decor.push({
          kind: random() > 0.5 ? "vase" : "sphere",
          position: [(cursor + right) / 2, cell.floorY, zFront - 0.14],
          scale: 0.8 + random() * 0.3,
          color: DECOR_COLORS[Math.floor(random() * DECOR_COLORS.length)],
        });
      }
      return;
    }

    // Decorative compartments above and below the catalogue rows.
    const variant = (cellIndex + cell.row) % 4;
    if (variant === 0) {
      const stack = addStack(fillers, random, cursor, cell.floorY, zFront);
      decor.push({ kind: "sphere", position: [cursor + stack.width / 2, stack.top, zFront - 0.12], scale: 0.7, color: "#B68A58" });
      cursor += stack.width + 0.06;
      while (cursor < right - 0.06) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
    } else if (variant === 1) {
      while (cursor < cell.x + cell.width * 0.12) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
      decor.push({ kind: "bookend", position: [cursor + 0.02, cell.floorY, zFront - 0.12], scale: 1, color: "#B68A58" });
      decor.push({ kind: "vase", position: [(cell.x + right) / 2 + 0.08, cell.floorY, zFront - 0.16], scale: 1.15, color: DECOR_COLORS[Math.floor(random() * 3)] });
    } else if (variant === 2) {
      decor.push({ kind: "frame", position: [cell.x - cell.width * 0.22, cell.floorY, zFront - 0.3], scale: 1, color: "#202020" });
      cursor = cell.x + 0.05;
      const stack = addStack(fillers, random, cursor, cell.floorY, zFront);
      decor.push({ kind: "bowl", position: [cursor + stack.width / 2, stack.top, zFront - 0.12], scale: 0.9, color: "#F7F7F5" });
      cursor += stack.width + 0.05;
      while (cursor < right - 0.06) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
    } else {
      while (cursor < right - 0.06) cursor += addFiller(fillers, random, cursor, cell.floorY, maxHeight, zFront);
      // Lean the last book for a lived-in look.
      const last = fillers[fillers.length - 1];
      last.rotationZ = 0.2;
      last.position[0] += 0.045;
      last.position[1] -= 0.01;
    }
  });

  return { fillers, catalog, decor };
};

let cached: LibraryLayout | null = null;
export const getLibraryLayout = () => (cached ??= buildLayout());

/** Fewer filler books on low-end devices. */
export const fillerSubset = (fillers: FillerInstance[], ratio: number) =>
  ratio >= 1 ? fillers : fillers.filter((_, index) => index % Math.round(1 / ratio) === 0);
