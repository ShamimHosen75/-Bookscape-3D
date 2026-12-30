"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Book } from "@/types/book";
import { ensureBackCover, getBookMaterials, getInnerMaterial, getPagesMaterial } from "@/three/materials/bookMaterials";

const BOARD = 0.0028;

/**
 * A realistic hardcover: front and back boards that overhang a slightly
 * inset page block, plus a spine board. Front faces +z, the spine faces -x.
 * Built at the book's real size; parents scale it.
 */
export const Book3D = ({ book, castShadow = false, withBack = true }: { book: Book; castShadow?: boolean; withBack?: boolean }) => {
  const { height, width, depth } = book.dimensions;

  const materials = useMemo(() => {
    const set = getBookMaterials(book);
    const back = withBack ? ensureBackCover(book) : set.back;
    const inner = getInnerMaterial();
    const pages = getPagesMaterial();
    return {
      // box faces: +x, -x, +y, -y, +z, -z
      front: [set.board, set.board, set.board, set.board, set.cover, inner],
      back: [set.board, set.board, set.board, set.board, inner, back],
      spine: [set.board, set.spine, set.board, set.board, set.board, set.board],
      pages,
    };
  }, [book, withBack]);

  const blockWidth = width - BOARD - 0.004;
  const blockHeight = height - 0.007;
  const blockDepth = depth - BOARD * 2;

  return (
    <group>
      <mesh position={[0, 0, depth / 2 - BOARD / 2]} material={materials.front} castShadow={castShadow}>
        <boxGeometry args={[width, height, BOARD]} />
      </mesh>
      <mesh position={[0, 0, -depth / 2 + BOARD / 2]} material={materials.back} castShadow={castShadow}>
        <boxGeometry args={[width, height, BOARD]} />
      </mesh>
      <mesh position={[-width / 2 + BOARD / 2, 0, 0]} material={materials.spine} castShadow={castShadow}>
        <boxGeometry args={[BOARD, height, depth]} />
      </mesh>
      <mesh position={[-width / 2 + BOARD + blockWidth / 2, 0, 0]} material={materials.pages}>
        <boxGeometry args={[blockWidth, blockHeight, blockDepth]} />
      </mesh>
    </group>
  );
};
