import { categories } from "@/data/categories.ts";
import type { CategoryId } from "@/types/book";

/**
 * Single source of truth for the architecture of the virtual library.
 * Units are metres. The visitor looks at the back wall (z = BACK_WALL_Z) in
 * WALL mode and turns right to the architectural bookshelf (x = LIBRARY_X)
 * in SHELF mode.
 */
export const ROOM = {
  minX: -6.5,
  maxX: 6.5,
  minZ: -3,
  maxZ: 7.2,
  height: 4.4,
};

export const BACK_WALL_Z = ROOM.minZ;

/** Books are modelled at real size, then scaled up for the installation. */
export const SHELF_BOOK_SCALE = 1.5;

export const FLOATING_SHELF = {
  y: 1.02,
  length: 5.6,
  depth: 0.32,
  thickness: 0.07,
  z: BACK_WALL_Z + 0.16,
};

/** Evening reading nook around the book wall: walnut bookcase (left) and dusk window (right). */
export const NOOK = {
  bookcaseRight: -3.05,
  windowLeft: 3.05,
  depth: 0.36,
  columns: 3,
  shelves: 6,
  plinth: 0.14,
  board: 0.04,
  upright: 0.045,
  rowHeight: 0.66,
};

export const GALLERY = {
  y: 2.42,
  z: BACK_WALL_Z + 0.2,
  spacing: 0.46,
  selectedGap: 0.62,
  scale: 1.85,
  selectedScale: 3.05,
  selectedZ: BACK_WALL_Z + 0.9,
  selectedY: 2.32,
  window: 7,
};

/* ---------- Architectural library (right wall) ---------- */

export const LIBRARY = {
  /** World x of the wall the library stands against. */
  wallX: ROOM.maxX,
  /** World z of the library's centre line. */
  centerZ: 1.4,
  depth: 0.44,
  height: 4.12,
  plinth: 0.62,
  board: 0.05,
  pillar: 0.07,
  columns: [1.18, 1.18, 1.46, 1.46, 1.18, 1.18],
  rows: 4,
};

export const libraryWidth =
  LIBRARY.columns.reduce((sum, width) => sum + width, 0) + LIBRARY.pillar * (LIBRARY.columns.length + 1);

const rowHeight = (LIBRARY.height - LIBRARY.plinth - LIBRARY.board) / LIBRARY.rows;

export type LibraryCell = {
  row: number;
  column: number;
  /** Local x centre (local +x maps to world +z). */
  x: number;
  width: number;
  /** Local y of the shelf board the books stand on. */
  floorY: number;
  height: number;
  categoryId: CategoryId | null;
  prominent: boolean;
};

const buildCells = (): LibraryCell[] => {
  const cells: LibraryCell[] = [];
  let cursor = -libraryWidth / 2 + LIBRARY.pillar;
  const columnCentres = LIBRARY.columns.map((width) => {
    const centre = cursor + width / 2;
    cursor += width + LIBRARY.pillar;
    return centre;
  });

  for (let row = 0; row < LIBRARY.rows; row += 1) {
    LIBRARY.columns.forEach((width, column) => {
      const floorY = LIBRARY.plinth + LIBRARY.board + row * rowHeight;
      // Rows 1 and 2 (eye level) hold the twelve catalogue sections.
      const categoryIndex = row === 1 || row === 2 ? (2 - row) * 6 + column : -1;
      cells.push({
        row,
        column,
        x: columnCentres[column],
        width,
        floorY,
        height: rowHeight - LIBRARY.board,
        categoryId: categoryIndex >= 0 ? categories[categoryIndex].id : null,
        prominent: column === 2 || column === 3,
      });
    });
  }
  return cells;
};

export const LIBRARY_CELLS = buildCells();
export const LIBRARY_ROW_HEIGHT = rowHeight;

export const cellForCategory = (categoryId: CategoryId) =>
  LIBRARY_CELLS.find((cell) => cell.categoryId === categoryId)!;

/** Converts a library-local point to world space (group rotated -90° about Y). */
export const libraryLocalToWorld = (x: number, y: number, z: number): [number, number, number] => [
  LIBRARY.wallX - LIBRARY.depth / 2 - 0.02 - z,
  y,
  LIBRARY.centerZ + x,
];

export const LIBRARY_FRONT_X = LIBRARY.wallX - LIBRARY.depth - 0.02;
