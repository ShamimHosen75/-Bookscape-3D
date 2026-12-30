"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Book } from "@/types/book";
import { Book3D } from "./Book3D";
import { getSoftShadowTexture } from "@/three/materials/textures";
import { BACK_WALL_Z, GALLERY, SHELF_BOOK_SCALE } from "@/three/scene/layout";
import { presentationState, resetPresentation } from "@/three/interactions/presentationState";
import { setCursor } from "@/three/interactions/cursor";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { damp, dampAngle } from "@/utils/math";

const PRESENT_YAW = 0.38;

type ItemProps = {
  book: Book;
  offset: number;
  spacing: number;
  windowSize: number;
};

const shadowGeometry = new THREE.PlaneGeometry(1, 1);

/** One cover on the wall; the selected one becomes the floating hero book. */
const GalleryItem = ({ book, offset, spacing, windowSize }: ItemProps) => {
  const group = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const hovered = useRef(false);
  const initialised = useRef(false);
  const selected = offset === 0;
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const flipped = useLibraryStore((state) => (selected ? state.flipped : false));
  const { height, width } = book.dimensions;

  const shadowMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(),
        color: "#000000",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => shadowMaterial.dispose(), [shadowMaterial]);

  // When a book is pulled from the shelf, start the hero animation from the shelf.
  useEffect(() => {
    if (!selected || !group.current) return;
    const origin = useLibraryStore.getState().selectionOrigin;
    if (origin && origin.id === book.id && origin.source === "floating-shelf") {
      group.current.position.set(...origin.position);
      group.current.rotation.set(0, Math.PI / 2, 0);
      group.current.scale.setScalar(SHELF_BOOK_SCALE);
      initialised.current = true;
    }
    resetPresentation();
  }, [selected, book.id]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const distance = Math.abs(offset);
    const side = Math.sign(offset);
    const edgeFade = THREE.MathUtils.clamp(windowSize - distance, 0, 1);
    const time = state.clock.elapsedTime;

    let x = 0;
    let y = GALLERY.y;
    let z = GALLERY.z;
    let scale = GALLERY.scale * edgeFade;
    let yaw = 0;
    let pitch = 0;

    if (selected) {
      const float = reducedMotion ? 0 : Math.sin(time * 1.1) * 0.025;
      y = GALLERY.selectedY + float;
      z = GALLERY.selectedZ;
      scale = GALLERY.selectedScale;
      const idleSway = reducedMotion || presentationState.dragging ? 0 : Math.sin(time * 0.45) * 0.08;
      yaw = PRESENT_YAW + idleSway + presentationState.yaw + (flipped ? Math.PI : 0);
      pitch = presentationState.pitch;
    } else {
      x = side * (GALLERY.selectedGap + (distance - 1) * spacing) + side * width * GALLERY.scale * 0.5;
      z = GALLERY.z + (hovered.current ? 0.08 : 0);
      y = GALLERY.y + (hovered.current ? 0.04 : 0);
      yaw = -side * 0.06;
    }

    if (!initialised.current) {
      node.position.set(x, y, z);
      node.rotation.set(pitch, yaw, 0);
      node.scale.setScalar(0.0001);
      initialised.current = true;
    }

    const speed = reducedMotion ? 30 : selected ? 4.2 : 6;
    node.position.x = damp(node.position.x, x, speed, delta);
    node.position.y = damp(node.position.y, y, speed, delta);
    node.position.z = damp(node.position.z, z, speed, delta);
    node.rotation.y = dampAngle(node.rotation.y, yaw, presentationState.dragging && selected ? 18 : speed * 0.9, delta);
    node.rotation.x = damp(node.rotation.x, pitch, 8, delta);
    node.scale.setScalar(damp(node.scale.x, Math.max(scale, 0.0001), speed, delta));
    node.visible = node.scale.x > 0.003;

    // Soft drop shadow on the wall, larger and fainter the further the book floats.
    if (shadow.current) {
      const away = node.position.z - BACK_WALL_Z;
      const s = node.scale.x;
      shadow.current.position.set(node.position.x + away * 0.06, node.position.y - 0.04 - away * 0.1, BACK_WALL_Z + 0.003);
      shadow.current.scale.set(width * s * (1.25 + away * 0.5), height * s * (1.2 + away * 0.3), 1);
      shadowMaterial.opacity = node.visible ? THREE.MathUtils.clamp(0.42 - away * 0.28, 0.1, 0.38) * Math.min(1, s / GALLERY.scale) : 0;
    }
  });

  const onOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    hovered.current = true;
    setCursor(selected ? "grab" : "pointer");
    if (!selected) useLibraryStore.getState().setHovered({ id: book.id, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const onMove = (event: ThreeEvent<PointerEvent>) => {
    if (selected) return;
    event.stopPropagation();
    useLibraryStore.getState().setHovered({ id: book.id, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
  };
  const onOut = () => {
    hovered.current = false;
    setCursor("default");
    const store = useLibraryStore.getState();
    if (store.hovered?.id === book.id) store.setHovered(null);
  };
  const onDown = (event: ThreeEvent<PointerEvent>) => {
    if (!selected) return;
    event.stopPropagation();
    presentationState.pointerOnBook = true;
  };
  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 6) return;
    event.stopPropagation();
    if (!selected) useLibraryStore.getState().selectBook(book.id, "gallery");
  };
  /** Double-click any book on the wall to open it in the reader. */
  const onDoubleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const store = useLibraryStore.getState();
    if (store.selectedId !== book.id) store.selectBook(book.id, "gallery");
    store.setHovered(null);
    store.setPreviewOpen(true);
  };

  return (
    <>
      <group
        ref={group}
        onPointerOver={onOver}
        onPointerMove={onMove}
        onPointerOut={onOut}
        onPointerDown={onDown}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
      >
        <Book3D book={book} withBack={selected} />
      </group>
      <mesh ref={shadow} geometry={shadowGeometry} material={shadowMaterial} renderOrder={1} />
    </>
  );
};

/**
 * Horizontal gallery of book covers on the main wall (the primary reference's
 * signature interaction). Only a window of covers around the selection is
 * mounted, so the gallery scales to any collection size.
 */
export const WallGallery = () => {
  const visibleBooks = useLibraryStore((state) => state.visibleBooks);
  const selectedId = useLibraryStore((state) => state.selectedId);
  const isCompact = useSettingsStore((state) => state.isCompact);
  const selectedIndex = Math.max(0, visibleBooks.findIndex((book) => book.id === selectedId));
  const windowSize = isCompact ? 4 : GALLERY.window;
  const spacing = isCompact ? GALLERY.spacing * 0.86 : GALLERY.spacing;

  const items = visibleBooks
    .map((book, index) => ({ book, offset: index - selectedIndex }))
    .filter(({ offset }) => Math.abs(offset) <= windowSize);

  return (
    <group>
      {items.map(({ book, offset }) => (
        <GalleryItem key={book.id} book={book} offset={offset} spacing={spacing} windowSize={windowSize} />
      ))}
    </group>
  );
};
