"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { books } from "@/data/books.ts";
import { ShelfBook, type ShelfBookTarget } from "@/three/books/ShelfBook";
import { LedStrip } from "@/three/environment/LedStrip";
import { FLOATING_STRIP } from "@/three/environment/lightState";
import { getSoftShadowTexture } from "@/three/materials/textures";
import { BACK_WALL_Z, FLOATING_SHELF, SHELF_BOOK_SCALE } from "@/three/scene/layout";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { damp, seeded } from "@/utils/math";

const GAP = 0.0045;
const shelfTop = FLOATING_SHELF.y + FLOATING_SHELF.thickness / 2;
const shelfFront = FLOATING_SHELF.z + FLOATING_SHELF.depth / 2;

/** Packs the visible books side by side, centred on the shelf. */
const usePackedTargets = () => {
  const visibleBooks = useLibraryStore((state) => state.visibleBooks);
  const selectedId = useLibraryStore((state) => state.selectedId);
  const mode = useLibraryStore((state) => state.mode);

  return useMemo(() => {
    const random = seeded(42);
    const jitter = new Map(books.map((book) => [book.id, (random() - 0.5) * 0.02]));
    const visible = new Set(visibleBooks.map((book) => book.id));
    const total = visibleBooks.reduce((sum, book) => sum + book.dimensions.depth * SHELF_BOOK_SCALE + GAP, -GAP);

    const packedX = new Map<string, number>();
    let cursor = -total / 2;
    visibleBooks.forEach((book) => {
      const thickness = book.dimensions.depth * SHELF_BOOK_SCALE;
      packedX.set(book.id, cursor + thickness / 2);
      cursor += thickness + GAP;
    });

    // Hidden books keep their place from the full collection so they sink out in place.
    const allTotal = books.reduce((sum, book) => sum + book.dimensions.depth * SHELF_BOOK_SCALE + GAP, -GAP);
    let allCursor = -allTotal / 2;
    const fallbackX = new Map<string, number>();
    books.forEach((book) => {
      const thickness = book.dimensions.depth * SHELF_BOOK_SCALE;
      fallbackX.set(book.id, allCursor + thickness / 2);
      allCursor += thickness + GAP;
    });

    const targets = books.map((book): ShelfBookTarget => {
      const height = book.dimensions.height * SHELF_BOOK_SCALE;
      const coverWidth = book.dimensions.width * SHELF_BOOK_SCALE;
      const isVisible = visible.has(book.id);
      const isSelected = book.id === selectedId && isVisible;
      const x = packedX.get(book.id) ?? fallbackX.get(book.id)!;
      const y = shelfTop + height / 2 + (isSelected ? height * 0.42 : 0) + (isVisible ? 0 : -0.25);
      const z = shelfFront - coverWidth / 2 - 0.018 + (isSelected ? 0.03 : 0);
      return {
        position: [x, y, z],
        rotation: [0, 0, isSelected ? 0 : jitter.get(book.id)! * 0.6],
        scale: SHELF_BOOK_SCALE,
        hidden: !isVisible,
      };
    });

    return { targets, halfWidth: total / 2 };
  }, [visibleBooks, selectedId, mode]);
};

const Bookend = ({ side, halfWidth, material }: { side: -1 | 1; halfWidth: number; material: THREE.Material }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x = damp(ref.current.position.x, side * (halfWidth + 0.035), 6, delta);
  });
  return (
    <group ref={ref} position={[side * (halfWidth + 0.035), shelfTop, shelfFront - 0.14]} scale={[side, 1, 1]}>
      <mesh position={[0.015, 0.005, 0]} material={material} castShadow>
        <boxGeometry args={[0.07, 0.01, 0.13]} />
      </mesh>
      <mesh position={[-0.016, 0.12, 0]} material={material} castShadow>
        <boxGeometry args={[0.008, 0.24, 0.13]} />
      </mesh>
    </group>
  );
};

/**
 * The long floating shelf from the primary reference: a slim white ledge on
 * the main wall holding every book in the current collection spine-out.
 */
export const FloatingShelf = () => {
  const quality = useSettingsStore((state) => state.quality);
  const { targets, halfWidth } = usePackedTargets();

  const materials = useMemo(
    () => ({
      shelf: new THREE.MeshStandardMaterial({ color: "#F9F8F6", roughness: 0.35 }),
      bronze: new THREE.MeshStandardMaterial({ color: "#B68A58", roughness: 0.3, metalness: 0.9 }),
      shadow: new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(),
        color: "#000000",
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    }),
    [],
  );

  return (
    <group>
      {/* the ledge */}
      <mesh position={[0, FLOATING_SHELF.y, FLOATING_SHELF.z]} material={materials.shelf} castShadow receiveShadow>
        <boxGeometry args={[FLOATING_SHELF.length, FLOATING_SHELF.thickness, FLOATING_SHELF.depth]} />
      </mesh>
      {/* soft contact shadow on the wall beneath it */}
      <mesh position={[0, FLOATING_SHELF.y - 0.1, BACK_WALL_Z + 0.002]} material={materials.shadow}>
        <planeGeometry args={[FLOATING_SHELF.length + 0.5, 0.5]} />
      </mesh>

      <LedStrip
        index={FLOATING_STRIP}
        length={FLOATING_SHELF.length - 0.1}
        position={[0, FLOATING_SHELF.y - FLOATING_SHELF.thickness / 2 - 0.005, shelfFront - 0.04]}
        glow={[
          {
            position: [0, FLOATING_SHELF.y - FLOATING_SHELF.thickness / 2 - 0.55, BACK_WALL_Z + 0.004],
            size: [FLOATING_SHELF.length + 0.4, 0.95],
            strength: 0.7,
          },
        ]}
        areaLight={quality === "high" ? { intensity: 0.9, lookAt: [0, 0, shelfFront + 0.6] } : null}
      />

      <Bookend side={-1} halfWidth={halfWidth} material={materials.bronze} />
      <Bookend side={1} halfWidth={halfWidth} material={materials.bronze} />

      {books.map((book, i) => (
        <ShelfBook key={book.id} book={book} target={targets[i]} source="floating-shelf" castShadow={quality === "high"} />
      ))}
    </group>
  );
};
