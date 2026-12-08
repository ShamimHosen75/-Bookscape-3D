"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FILLER_COLORS } from "@/three/architecture/libraryLayout";
import { getDuskTexture, getFillerSpineTexture } from "@/three/materials/textures";
import { BACK_WALL_Z, NOOK, ROOM } from "@/three/scene/layout";
import { useSettingsStore } from "@/store/useSettingsStore";
import { seeded } from "@/utils/math";
import { NOOK_STRIP_START } from "./lightState";
import { LedStrip } from "./LedStrip";

/**
 * The evening reading nook around the book wall: a floor-to-ceiling walnut
 * bookcase with an LED under every shelf on the left, and a full-height
 * window onto dusk greenery on the right.
 */

const WALNUT = "#3B2A1E";
const WALNUT_BACK = "#2A1E16";
const FRAME = "#1B1B1B";

const bookcaseBoards = () => {
  const ys: number[] = [];
  for (let i = 0; i <= NOOK.shelves; i += 1) ys.push(NOOK.plinth + i * NOOK.rowHeight);
  return ys;
};

type Filler = { position: [number, number, number]; size: [number, number, number]; rotationZ: number; color: string };

const buildFillers = (): Filler[] => {
  const random = seeded(4242);
  const fillers: Filler[] = [];
  const boards = bookcaseBoards();
  const columnWidth = (NOOK.bookcaseRight - ROOM.minX - NOOK.upright * (NOOK.columns + 1)) / NOOK.columns;
  const frontZ = BACK_WALL_Z + NOOK.depth - 0.03;
  for (let column = 0; column < NOOK.columns; column += 1) {
    const left = ROOM.minX + NOOK.upright + column * (columnWidth + NOOK.upright);
    for (let row = 0; row < NOOK.shelves; row += 1) {
      const floorY = boards[row] + NOOK.board / 2;
      const maxHeight = NOOK.rowHeight - NOOK.board - 0.06;
      let cursor = left + 0.03 + random() * 0.05;
      const end = left + columnWidth - 0.03;
      while (cursor < end - 0.05) {
        // Occasionally leave a gap or lay a short stack flat, like a lived-in shelf.
        const roll = random();
        if (roll < 0.05) {
          cursor += 0.12 + random() * 0.1;
          continue;
        }
        if (roll < 0.11 && end - cursor > 0.3) {
          let y = floorY;
          const width = 0.22 + random() * 0.05;
          const count = 3 + Math.floor(random() * 3);
          for (let i = 0; i < count; i += 1) {
            const t = 0.025 + random() * 0.025;
            fillers.push({
              position: [cursor + width / 2, y + t / 2, frontZ - 0.12],
              size: [width - random() * 0.04, t, 0.19],
              rotationZ: 0,
              color: FILLER_COLORS[Math.floor(random() * FILLER_COLORS.length)],
            });
            y += t;
          }
          cursor += width + 0.04;
          continue;
        }
        const thickness = 0.024 + random() * 0.042;
        if (cursor + thickness > end) break;
        const height = Math.min(maxHeight, 0.24 + random() * 0.2);
        const depth = 0.17 + random() * 0.07;
        const lean = roll > 0.97 ? 0.16 : 0;
        fillers.push({
          position: [cursor + thickness / 2 + (lean ? 0.03 : 0), floorY + height / 2 - (lean ? 0.01 : 0), frontZ - depth / 2],
          size: [thickness, height, depth],
          rotationZ: -lean,
          color: FILLER_COLORS[Math.floor(random() * FILLER_COLORS.length)],
        });
        cursor += thickness + 0.002 + random() * 0.004 + (lean ? 0.06 : 0);
      }
    }
  }
  return fillers;
};

const NookBooks = () => {
  const quality = useSettingsStore((state) => state.quality);
  const fillers = useMemo(() => {
    const all = buildFillers();
    return quality === "low" ? all.filter((_, i) => i % 2 === 0) : all;
  }, [quality]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: getFillerSpineTexture(), roughness: 0.62 }), []);

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const color = new THREE.Color();
    fillers.forEach((filler, index) => {
      quaternion.setFromEuler(euler.set(0, 0, filler.rotationZ));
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

const WalnutBookcase = () => {
  const materials = useMemo(
    () => ({
      wood: new THREE.MeshStandardMaterial({ color: WALNUT, roughness: 0.55 }),
      back: new THREE.MeshStandardMaterial({ color: WALNUT_BACK, roughness: 0.8 }),
    }),
    [],
  );
  const width = NOOK.bookcaseRight - ROOM.minX;
  const centerX = (NOOK.bookcaseRight + ROOM.minX) / 2;
  const depth = NOOK.depth;
  const z = BACK_WALL_Z + depth / 2;
  const boards = bookcaseBoards();
  const columnWidth = (width - NOOK.upright * (NOOK.columns + 1)) / NOOK.columns;
  const uprightXs = Array.from({ length: NOOK.columns + 1 }, (_, i) => ROOM.minX + NOOK.upright / 2 + i * (columnWidth + NOOK.upright));

  return (
    <group>
      <mesh position={[centerX, ROOM.height / 2, BACK_WALL_Z + 0.012]} material={materials.back} receiveShadow>
        <boxGeometry args={[width, ROOM.height, 0.02]} />
      </mesh>
      {uprightXs.map((x) => (
        <mesh key={x} position={[x, ROOM.height / 2, z]} material={materials.wood} castShadow receiveShadow>
          <boxGeometry args={[NOOK.upright, ROOM.height, depth]} />
        </mesh>
      ))}
      {boards.map((y) => (
        <mesh key={y} position={[centerX, y, z]} material={materials.wood} castShadow receiveShadow>
          <boxGeometry args={[width, NOOK.board, depth]} />
        </mesh>
      ))}
      {/* plinth */}
      <mesh position={[centerX, NOOK.plinth / 2, z]} material={materials.wood} receiveShadow>
        <boxGeometry args={[width, NOOK.plinth, depth]} />
      </mesh>
      <NookBooks />
      {/* An LED under every shelf board, washing the books below */}
      {boards.slice(1, NOOK.shelves + 1).map((y, i) => (
        <LedStrip
          key={y}
          index={NOOK_STRIP_START + i}
          length={width - 0.08}
          position={[centerX, y - NOOK.board / 2 - 0.006, BACK_WALL_Z + depth - 0.04]}
          phase={0.2 + i * 0.05}
          glow={[
            {
              position: [centerX, y - NOOK.rowHeight / 2, BACK_WALL_Z + 0.024],
              size: [width, NOOK.rowHeight],
              strength: 0.8,
            },
            {
              position: [centerX, y - NOOK.rowHeight + NOOK.board / 2 + 0.003, z],
              size: [width, depth],
              rotation: [-Math.PI / 2, 0, 0],
              strength: 0.4,
            },
          ]}
        />
      ))}
    </group>
  );
};

const DuskWindow = ({ wallMaterial }: { wallMaterial: THREE.Material }) => {
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: FRAME, roughness: 0.4, metalness: 0.5 }), []);
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.06, roughness: 0.05, depthWrite: false }),
    [],
  );
  const frosted = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#C7CFD6", transparent: true, opacity: 0.28, roughness: 0.9, depthWrite: false }),
    [],
  );
  const dusk = useMemo(() => new THREE.MeshBasicMaterial({ map: getDuskTexture(), toneMapped: false }), []);

  const left = NOOK.windowLeft;
  const right = ROOM.maxX - 0.12;
  const bottom = 0.04;
  const top = ROOM.height - 0.14;
  const width = right - left;
  const height = top - bottom;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const z = BACK_WALL_Z;
  const mullionX = left + width * 0.52;
  const transomY = 0.98;

  return (
    <group>
      {/* wall around the opening */}
      <mesh position={[cx, (top + ROOM.height) / 2, z - 0.15]} material={wallMaterial}>
        <boxGeometry args={[width + 0.4, ROOM.height - top, 0.3]} />
      </mesh>
      <mesh position={[(right + ROOM.maxX) / 2, ROOM.height / 2, z - 0.15]} material={wallMaterial}>
        <boxGeometry args={[ROOM.maxX - right, ROOM.height, 0.3]} />
      </mesh>
      {/* frame */}
      {[
        { p: [cx, top - 0.025, z], s: [width, 0.05, 0.08] },
        { p: [cx, bottom + 0.025, z], s: [width, 0.05, 0.08] },
        { p: [left + 0.025, cy, z], s: [0.05, height, 0.08] },
        { p: [right - 0.025, cy, z], s: [0.05, height, 0.08] },
        { p: [mullionX, cy, z], s: [0.045, height, 0.07] },
        { p: [cx, transomY, z], s: [width, 0.04, 0.07] },
      ].map(({ p, s }, i) => (
        <mesh key={i} position={p as [number, number, number]} material={frame} castShadow>
          <boxGeometry args={s as [number, number, number]} />
        </mesh>
      ))}
      <mesh position={[cx, (transomY + top) / 2, z - 0.01]} material={glass}>
        <planeGeometry args={[width, top - transomY]} />
      </mesh>
      {/* privacy-frosted lower band, as in a city reading room */}
      <mesh position={[cx, (transomY + bottom) / 2, z - 0.01]} material={frosted}>
        <planeGeometry args={[width, transomY - bottom]} />
      </mesh>
      {/* dusk garden beyond */}
      <mesh position={[cx + 0.6, 2.4, z - 3.2]} material={dusk}>
        <planeGeometry args={[9, 7.2]} />
      </mesh>
      {/* cool evening light falling in through the glass */}
      <spotLight
        position={[cx, 3.6, z - 1.4]}
        target-position={[cx - 0.6, 0, z + 2.4]}
        angle={0.75}
        penumbra={0.9}
        intensity={6}
        distance={9}
        decay={1.6}
        color="#9DB3D9"
      />
    </group>
  );
};

export const ReadingNook = ({ wallMaterial }: { wallMaterial: THREE.Material }) => (
  <group>
    <WalnutBookcase />
    <DuskWindow wallMaterial={wallMaterial} />
  </group>
);
