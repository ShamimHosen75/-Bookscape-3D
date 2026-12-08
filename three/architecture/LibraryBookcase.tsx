"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { categoryById } from "@/data/categories.ts";
import { ShelfBook, type ShelfBookTarget } from "@/three/books/ShelfBook";
import { LedStrip, ensureAreaLights } from "@/three/environment/LedStrip";
import { PLINTH_STRIP, stripColor, stripLevel } from "@/three/environment/lightState";
import { getFillerSpineTexture, getGlowTexture } from "@/three/materials/textures";
import {
  LIBRARY,
  LIBRARY_CELLS,
  LIBRARY_ROW_HEIGHT,
  SHELF_BOOK_SCALE,
  libraryLocalToWorld,
  libraryWidth,
  type LibraryCell,
} from "@/three/scene/layout";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { damp } from "@/utils/math";
import { fillerSubset, getLibraryLayout, type DecorItem } from "./libraryLayout";
import { Decor } from "./Decor";

const STRUCTURE_COLOR = "#F7F7F5";
const BACK_COLOR = "#EDE9E1";
const FEATURE_BACK_COLOR = "#D8D0C4";

export const cellStripIndex = (cell: LibraryCell) => 1 + cell.column * LIBRARY.rows + cell.row;

const createSectionLabel = (title: string, subtitle: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#2A2622";
  ctx.font = "600 64px 'Inter Variable', Inter, Arial, sans-serif";
  ctx.letterSpacing = "22px";
  ctx.fillText(title.toUpperCase(), 512, 62);
  ctx.fillStyle = "#8A7C6A";
  ctx.font = "italic 400 34px 'Playfair Display', Georgia, serif";
  ctx.letterSpacing = "1px";
  ctx.fillText(subtitle, 512, 126);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/** Library-local transform for each catalogue book, given the current selection state. */
const useCatalogTargets = () => {
  const selectedId = useLibraryStore((state) => state.selectedId);
  const mode = useLibraryStore((state) => state.mode);
  const layout = getLibraryLayout();

  return useMemo(
    () =>
      layout.catalog.map((placement): ShelfBookTarget & { id: string } => {
        const base: ShelfBookTarget = {
          position: placement.position,
          rotation: [0, 0, placement.rotationZ],
          scale: SHELF_BOOK_SCALE,
        };
        if (placement.book.id !== selectedId) return { id: placement.book.id, ...base };
        if (mode === "shelf") {
          // Pulled out of the shelf and turned to show its cover to the visitor.
          return {
            id: placement.book.id,
            position: [placement.cell.x + 0.08, placement.cell.floorY + placement.cell.height * 0.52, LIBRARY.depth / 2 + 0.75],
            rotation: [0, -Math.PI / 2 + 0.32, 0],
            scale: SHELF_BOOK_SCALE * 1.15,
            float: true,
          };
        }
        return {
          id: placement.book.id,
          ...base,
          position: [placement.position[0], placement.position[1] + 0.02, placement.position[2] + 0.09],
        };
      }),
    [layout, selectedId, mode],
  );
};

const FillerBooks = () => {
  const quality = useSettingsStore((state) => state.quality);
  const layout = getLibraryLayout();
  const fillers = useMemo(() => fillerSubset(layout.fillers, quality === "low" ? 0.5 : 1), [layout, quality]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ map: getFillerSpineTexture(), roughness: 0.62 }),
    [],
  );

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const color = new THREE.Color();
    fillers.forEach((filler, index) => {
      euler.set(0, 0, filler.rotationZ);
      quaternion.setFromEuler(euler);
      matrix.compose(new THREE.Vector3(...filler.position), quaternion, new THREE.Vector3(...filler.size));
      instanced.setMatrixAt(index, matrix);
      instanced.setColorAt(index, color.set(filler.color));
    });
    instanced.instanceMatrix.needsUpdate = true;
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    instanced.computeBoundingSphere();
  }, [fillers]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, fillers.length]} material={material} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
};

/** Soft bronze halo behind the active category's compartment. */
const CategoryFocus = ({ cell }: { cell: LibraryCell }) => {
  const category = useLibraryStore((state) => state.category);
  const active = category === cell.categoryId;
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#B68A58",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        map: getGlowTexture(),
        toneMapped: false,
      }),
    [],
  );
  useFrame((_, delta) => {
    material.opacity = damp(material.opacity, active ? 0.55 : 0, 4, delta);
  });
  return (
    <mesh position={[cell.x, cell.floorY + cell.height / 2, -LIBRARY.depth / 2 + 0.025]} material={material}>
      <planeGeometry args={[cell.width, cell.height]} />
    </mesh>
  );
};

/** Physically based wash from each shelf row (world space, rendered outside the rotated group). */
export const RowAreaLights = () => {
  ensureAreaLights();
  const rows = useMemo(() => Array.from({ length: LIBRARY.rows }, (_, row) => row), []);
  const lights = useRef<(THREE.RectAreaLight | null)[]>([]);
  const color = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    lights.current.forEach((light, row) => {
      if (!light) return;
      const y = LIBRARY.plinth + LIBRARY.board + (row + 1) * LIBRARY_ROW_HEIGHT - LIBRARY.board - 0.02;
      light.lookAt(new THREE.Vector3(...libraryLocalToWorld(0, y - 1, LIBRARY.depth / 2 + 0.25)));
    });
  }, []);

  useFrame(() => {
    lights.current.forEach((light, row) => {
      if (!light) return;
      const index = 1 + 2 * LIBRARY.rows + row;
      const level = stripLevel(index);
      stripColor(index, color);
      light.color.copy(color);
      light.intensity = level * 2.2;
      light.visible = level > 0.01;
    });
  });

  return (
    <>
      {rows.map((row) => {
        const y = LIBRARY.plinth + LIBRARY.board + (row + 1) * LIBRARY_ROW_HEIGHT - LIBRARY.board - 0.02;
        return (
          <rectAreaLight
            key={row}
            ref={(light) => {
              lights.current[row] = light;
            }}
            position={libraryLocalToWorld(0, y, LIBRARY.depth / 2 - 0.04)}
            width={libraryWidth - 0.2}
            height={0.05}
            intensity={0}
          />
        );
      })}
    </>
  );
};

const ArchedCrown = ({ material }: { material: THREE.Material }) => {
  const cells = LIBRARY_CELLS.filter((cell) => cell.row === LIBRARY.rows - 1 && cell.prominent);
  const left = cells[0].x - cells[0].width / 2 - LIBRARY.pillar;
  const right = cells[cells.length - 1].x + cells[cells.length - 1].width / 2 + LIBRARY.pillar;
  const width = right - left;
  const bottom = cells[0].floorY - LIBRARY.board;
  const top = LIBRARY.height;
  const height = top - bottom;

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(width / 2, height);
    shape.lineTo(-width / 2, height);
    shape.lineTo(-width / 2, 0);
    const inset = 0.16;
    const hole = new THREE.Path();
    hole.moveTo(-width / 2 + inset, LIBRARY.board);
    hole.lineTo(width / 2 - inset, LIBRARY.board);
    hole.lineTo(width / 2 - inset, height * 0.52);
    hole.absellipse(0, height * 0.52, width / 2 - inset, height * 0.36, 0, Math.PI, false);
    hole.lineTo(-width / 2 + inset, LIBRARY.board);
    shape.holes.push(hole);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false, curveSegments: 48 });
  }, [width, height]);

  return (
    <mesh geometry={geometry} material={material} position={[(left + right) / 2, bottom, LIBRARY.depth / 2 - 0.01]} castShadow receiveShadow />
  );
};

export const LibraryBookcase = () => {
  const quality = useSettingsStore((state) => state.quality);
  const layout = getLibraryLayout();
  const targets = useCatalogTargets();
  const selectedId = useLibraryStore((state) => state.selectedId);
  const mode = useLibraryStore((state) => state.mode);

  const materials = useMemo(
    () => ({
      structure: new THREE.MeshStandardMaterial({ color: STRUCTURE_COLOR, roughness: 0.45 }),
      back: new THREE.MeshStandardMaterial({ color: BACK_COLOR, roughness: 0.9 }),
      featureBack: new THREE.MeshStandardMaterial({ color: FEATURE_BACK_COLOR, roughness: 0.85 }),
      door: new THREE.MeshStandardMaterial({ color: "#F0EEE8", roughness: 0.38 }),
      groove: new THREE.MeshStandardMaterial({ color: "#C9C2B6", roughness: 0.8 }),
      bronze: new THREE.MeshStandardMaterial({ color: "#B68A58", roughness: 0.3, metalness: 0.9 }),
    }),
    [],
  );

  const labels = useMemo(
    () =>
      LIBRARY_CELLS.filter((cell) => cell.categoryId).map((cell) => {
        const category = categoryById[cell.categoryId!];
        return { cell, texture: createSectionLabel(category.name, category.tagline) };
      }),
    [],
  );

  const pillarXs = useMemo(() => {
    const xs: number[] = [];
    let cursor = -libraryWidth / 2 + LIBRARY.pillar / 2;
    xs.push(cursor);
    LIBRARY.columns.forEach((width) => {
      cursor += width + LIBRARY.pillar;
      xs.push(cursor);
    });
    return xs;
  }, []);

  const boardYs = useMemo(
    () => Array.from({ length: LIBRARY.rows + 1 }, (_, i) => LIBRARY.plinth + LIBRARY.board / 2 + i * LIBRARY_ROW_HEIGHT),
    [],
  );

  const featureLeft = LIBRARY_CELLS.find((cell) => cell.column === 2)!;
  const featureRight = LIBRARY_CELLS.find((cell) => cell.column === 3)!;
  const featureWidth = featureRight.x + featureRight.width / 2 - (featureLeft.x - featureLeft.width / 2);
  const groupPosition = libraryLocalToWorld(0, 0, 0);

  const presentedBook = mode === "shelf" ? layout.catalog.find((entry) => entry.book.id === selectedId) : undefined;

  return (
    <group position={groupPosition} rotation={[0, -Math.PI / 2, 0]}>
      {/* Back panels */}
      <mesh position={[0, (LIBRARY.height + LIBRARY.plinth) / 2, -LIBRARY.depth / 2 + 0.01]} material={materials.back} receiveShadow>
        <boxGeometry args={[libraryWidth, LIBRARY.height - LIBRARY.plinth, 0.02]} />
      </mesh>
      <mesh position={[(featureLeft.x + featureRight.x) / 2, (LIBRARY.height + LIBRARY.plinth) / 2, -LIBRARY.depth / 2 + 0.022]} material={materials.featureBack} receiveShadow>
        <boxGeometry args={[featureWidth, LIBRARY.height - LIBRARY.plinth, 0.004]} />
      </mesh>

      {/* Vertical pillars, slightly deeper around the central feature section */}
      {pillarXs.map((x, i) => {
        const feature = i >= 2 && i <= 4;
        return (
          <mesh key={i} position={[x, LIBRARY.height / 2, feature ? 0.02 : 0]} material={materials.structure} castShadow receiveShadow>
            <boxGeometry args={[LIBRARY.pillar, LIBRARY.height, LIBRARY.depth + (feature ? 0.04 : 0)]} />
          </mesh>
        );
      })}

      {/* Horizontal shelf boards */}
      {boardYs.map((y, i) => (
        <mesh key={i} position={[0, y, 0]} material={materials.structure} castShadow receiveShadow>
          <boxGeometry args={[libraryWidth, LIBRARY.board, LIBRARY.depth]} />
        </mesh>
      ))}

      {/* Crown cornice */}
      <mesh position={[0, LIBRARY.height + 0.04, 0.02]} material={materials.structure} castShadow>
        <boxGeometry args={[libraryWidth + 0.12, 0.08, LIBRARY.depth + 0.06]} />
      </mesh>
      <ArchedCrown material={materials.structure} />

      {/* Plinth cabinet with handle-less doors */}
      <mesh position={[0, LIBRARY.plinth / 2 + 0.04, 0]} material={materials.door} castShadow receiveShadow>
        <boxGeometry args={[libraryWidth, LIBRARY.plinth - 0.08, LIBRARY.depth]} />
      </mesh>
      {pillarXs.slice(1, -1).map((x) => (
        <mesh key={x} position={[x, LIBRARY.plinth / 2 + 0.04, LIBRARY.depth / 2 + 0.001]} material={materials.groove}>
          <boxGeometry args={[0.006, LIBRARY.plinth - 0.12, 0.002]} />
        </mesh>
      ))}
      <mesh position={[0, LIBRARY.plinth - 0.06, LIBRARY.depth / 2 + 0.001]} material={materials.groove}>
        <boxGeometry args={[libraryWidth - 0.1, 0.006, 0.002]} />
      </mesh>
      {/* Bronze kick rail */}
      <mesh position={[0, 0.02, LIBRARY.depth / 2 - 0.08]} material={materials.bronze}>
        <boxGeometry args={[libraryWidth - 0.05, 0.04, 0.01]} />
      </mesh>

      {/* Toe-kick LED washing the floor */}
      <LedStrip
        index={PLINTH_STRIP}
        length={libraryWidth - 0.1}
        position={[0, 0.045, LIBRARY.depth / 2 - 0.02]}
        glow={[
          {
            position: [0, 0.006, LIBRARY.depth / 2 + 0.38],
            size: [libraryWidth, 0.8],
            rotation: [-Math.PI / 2, 0, Math.PI],
            strength: 0.5,
          },
        ]}
      />

      {/* LED strips and light spill for every compartment */}
      {LIBRARY_CELLS.map((cell) => (
        <LedStrip
          key={`${cell.row}-${cell.column}`}
          index={cellStripIndex(cell)}
          length={cell.width - 0.02}
          position={[cell.x, cell.floorY + cell.height - 0.008, LIBRARY.depth / 2 - 0.035]}
          phase={cell.column * 0.08 + cell.row * 0.03}
          glow={[
            {
              position: [cell.x, cell.floorY + cell.height / 2, -LIBRARY.depth / 2 + 0.024],
              size: [cell.width, cell.height],
              strength: cell.prominent ? 0.85 : 0.75,
            },
            {
              position: [cell.x, cell.floorY + 0.002, 0],
              size: [cell.width, LIBRARY.depth],
              rotation: [-Math.PI / 2, 0, 0],
              strength: 0.35,
            },
          ]}
        />
      ))}

      {/* Section signage on the back panel */}
      {labels.map(({ cell, texture }) => (
        <mesh key={cell.categoryId ?? undefined} position={[cell.x, cell.floorY + cell.height - 0.13, -LIBRARY.depth / 2 + 0.03]}>
          <planeGeometry args={[Math.min(0.92, cell.width * 0.78), Math.min(0.92, cell.width * 0.78) * 0.156]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {LIBRARY_CELLS.filter((cell) => cell.categoryId).map((cell) => (
        <CategoryFocus key={cell.categoryId ?? undefined} cell={cell} />
      ))}

      <FillerBooks />
      {layout.decor.map((item: DecorItem, i) => (
        <Decor key={i} item={item} />
      ))}

      {layout.catalog.map((placement, i) => (
        <ShelfBook
          key={placement.book.id}
          book={placement.book}
          target={targets[i]}
          source="library"
          castShadow={quality !== "low"}
          onActivate={(book, world) => {
            const store = useLibraryStore.getState();
            if (store.selectedId === book.id && store.mode === "shelf") store.setPreviewOpen(true);
            else store.selectBook(book.id, "library", [world.x, world.y, world.z]);
          }}
        />
      ))}

      {/* Soft spotlight on the presented book */}
      {presentedBook ? (
        <pointLight
          position={[presentedBook.cell.x, presentedBook.cell.floorY + presentedBook.cell.height + 0.3, LIBRARY.depth / 2 + 1.3]}
          intensity={1.4}
          distance={3}
          decay={2}
          color="#fff2df"
        />
      ) : null}
    </group>
  );
};
