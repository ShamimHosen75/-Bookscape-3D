"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Book } from "@/types/book";
import { getPagesMaterial, getBookMaterials } from "@/three/materials/bookMaterials";
import { useLibraryStore, type SelectionSource } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { damp } from "@/utils/math";
import { setCursor } from "@/three/interactions/cursor";

export type ShelfBookTarget = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  /** Gentle levitation, used for presented books. */
  float?: boolean;
  hidden?: boolean;
};

type ShelfBookProps = {
  book: Book;
  target: ShelfBookTarget;
  source: SelectionSource;
  interactive?: boolean;
  /** Called on click instead of the default select behaviour (e.g. to dismiss). */
  onActivate?: (book: Book, worldPosition: THREE.Vector3) => void;
  castShadow?: boolean;
};

const HOVER_LIFT = 0.045;
const tmp = new THREE.Vector3();

/**
 * A single, individually rendered book standing spine-out on a shelf.
 * Smoothly damps toward its `target` transform, lifts on hover and reports
 * clicks so the selection can animate out of the shelf.
 */
export const ShelfBook = ({ book, target, source, interactive = true, onActivate, castShadow = true }: ShelfBookProps) => {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const initialised = useRef(false);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const { height, width, depth } = book.dimensions;

  const materials = useMemo(() => {
    const set = getBookMaterials(book);
    const pages = getPagesMaterial();
    // Per-instance spine clone so hover highlight stays local; the texture is shared.
    const spine = set.spine.clone();
    spine.emissive = new THREE.Color("#ffffff");
    spine.emissiveIntensity = 0;
    spine.emissiveMap = set.spine.map;
    return { list: [set.cover, set.board, pages, pages, spine, pages], spine };
  }, [book]);

  useEffect(() => () => materials.spine.dispose(), [materials]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const [x, y, z] = target.position;
    const lift = hovered.current ? HOVER_LIFT : 0;
    const bob = target.float && !reducedMotion ? Math.sin(state.clock.elapsedTime * 1.4) * 0.02 : 0;
    const targetScale = target.hidden ? 0.0001 : target.scale;

    if (!initialised.current) {
      node.position.set(x, y, z);
      node.rotation.set(...target.rotation);
      node.scale.setScalar(targetScale);
      initialised.current = true;
    }

    const speed = reducedMotion ? 30 : 7;
    node.position.x = damp(node.position.x, x, speed, delta);
    node.position.y = damp(node.position.y, y + lift + bob, speed, delta);
    node.position.z = damp(node.position.z, z + lift * 0.6, speed, delta);
    node.rotation.x = damp(node.rotation.x, target.rotation[0], speed * 0.8, delta);
    node.rotation.y = damp(node.rotation.y, target.rotation[1] + (target.float && !reducedMotion ? Math.sin(state.clock.elapsedTime * 0.7) * 0.12 : 0), speed * 0.8, delta);
    node.rotation.z = damp(node.rotation.z, target.rotation[2], speed * 0.8, delta);
    const nextScale = damp(node.scale.x, targetScale, speed, delta);
    node.scale.setScalar(nextScale);
    node.visible = nextScale > 0.002;

    materials.spine.emissiveIntensity = damp(materials.spine.emissiveIntensity, hovered.current ? 0.22 : 0, 10, delta);
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive || target.hidden) return;
    event.stopPropagation();
    hovered.current = true;
    setCursor("pointer");
    useLibraryStore.getState().setHovered({ id: book.id, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const handleMove = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive || !hovered.current) return;
    event.stopPropagation();
    useLibraryStore.getState().setHovered({ id: book.id, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const handleOut = () => {
    if (!hovered.current) return;
    hovered.current = false;
    setCursor("default");
    const store = useLibraryStore.getState();
    if (store.hovered?.id === book.id) store.setHovered(null);
  };
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!interactive || target.hidden || event.delta > 6) return;
    event.stopPropagation();
    const world = group.current!.getWorldPosition(tmp).clone();
    if (onActivate) onActivate(book, world);
    else useLibraryStore.getState().selectBook(book.id, source, [world.x, world.y, world.z]);
  };

  /** Double-click a spine to pull it out and open it in the reader. */
  const handleDoubleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!interactive || target.hidden) return;
    event.stopPropagation();
    const store = useLibraryStore.getState();
    if (store.selectedId !== book.id) {
      const world = group.current!.getWorldPosition(tmp).clone();
      store.selectBook(book.id, source, [world.x, world.y, world.z]);
    }
    store.setHovered(null);
    store.setPreviewOpen(true);
  };

  return (
    <group ref={group}>
      <mesh
        material={materials.list}
        castShadow={castShadow}
        receiveShadow
        onPointerOver={handleOver}
        onPointerMove={handleMove}
        onPointerOut={handleOut}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        <boxGeometry args={[depth, height, width]} />
      </mesh>
    </group>
  );
};
