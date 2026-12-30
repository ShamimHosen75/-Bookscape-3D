"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { getDuskTexture, getFloorTexture } from "@/three/materials/textures";
import { NOOK, ROOM } from "@/three/scene/layout";
import { useSettingsStore } from "@/store/useSettingsStore";
import { CROWN_STRIP } from "./lightState";
import { LedStrip } from "./LedStrip";
import { ReadingNook } from "./ReadingNook";

const WALL_COLOR = "#E4D9C8";
const TRIM_COLOR = "#FFFFFF";
const FRAME_COLOR = "#2A2724";

const WINDOWS = [
  { z: -1.35, width: 1.9 },
  { z: 1.25, width: 1.9 },
  { z: 3.85, width: 1.9 },
];
const WINDOW_BOTTOM = 0.32;
const WINDOW_TOP = 3.86;

/** Image-based lighting from three's procedural studio room — no remote HDRs. */
const SceneEnvironment = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.26;
    return () => {
      scene.environment = null;
      environment.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

const LeftWallWithWindows = ({ material }: { material: THREE.Material }) => {
  const frameMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: FRAME_COLOR, roughness: 0.4, metalness: 0.6 }),
    [],
  );
  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.08,
        roughness: 0.05,
        metalness: 0,
        depthWrite: false,
      }),
    [],
  );

  // Wall solids between and around the window openings.
  const segments = useMemo(() => {
    const result: { position: [number, number, number]; size: [number, number, number] }[] = [];
    const thickness = 0.3;
    const x = ROOM.minX - thickness / 2;
    let cursor = ROOM.minZ;
    WINDOWS.forEach(({ z, width }) => {
      const start = z - width / 2;
      if (start > cursor) result.push({ position: [x, ROOM.height / 2, (cursor + start) / 2], size: [thickness, ROOM.height, start - cursor] });
      result.push({ position: [x, WINDOW_BOTTOM / 2, z], size: [thickness, WINDOW_BOTTOM, width] });
      result.push({ position: [x, (WINDOW_TOP + ROOM.height) / 2, z], size: [thickness, ROOM.height - WINDOW_TOP, width] });
      cursor = z + width / 2;
    });
    result.push({ position: [x, ROOM.height / 2, (cursor + ROOM.maxZ) / 2], size: [thickness, ROOM.height, ROOM.maxZ - cursor] });
    return result;
  }, []);

  return (
    <group>
      {segments.map((segment, i) => (
        <mesh key={i} position={segment.position} material={material} castShadow receiveShadow>
          <boxGeometry args={segment.size} />
        </mesh>
      ))}
      {WINDOWS.map(({ z, width }) => {
        const height = WINDOW_TOP - WINDOW_BOTTOM;
        const centerY = (WINDOW_TOP + WINDOW_BOTTOM) / 2;
        const x = ROOM.minX - 0.12;
        return (
          <group key={z}>
            {/* outer frame */}
            <mesh position={[x, WINDOW_TOP - 0.02, z]} material={frameMaterial} castShadow>
              <boxGeometry args={[0.06, 0.04, width]} />
            </mesh>
            <mesh position={[x, WINDOW_BOTTOM + 0.02, z]} material={frameMaterial}>
              <boxGeometry args={[0.06, 0.04, width]} />
            </mesh>
            <mesh position={[x, centerY, z - width / 2 + 0.02]} material={frameMaterial} castShadow>
              <boxGeometry args={[0.06, height, 0.04]} />
            </mesh>
            <mesh position={[x, centerY, z + width / 2 - 0.02]} material={frameMaterial} castShadow>
              <boxGeometry args={[0.06, height, 0.04]} />
            </mesh>
            {/* mullion + transom */}
            <mesh position={[x, centerY, z]} material={frameMaterial} castShadow>
              <boxGeometry args={[0.05, height, 0.03]} />
            </mesh>
            <mesh position={[x, WINDOW_TOP - 0.9, z]} material={frameMaterial} castShadow>
              <boxGeometry args={[0.05, 0.03, width]} />
            </mesh>
            <mesh position={[x - 0.01, centerY, z]} rotation={[0, Math.PI / 2, 0]} material={glassMaterial}>
              <planeGeometry args={[width, height]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const Room = () => {
  const quality = useSettingsStore((state) => state.quality);
  const floorTexture = useMemo(() => getFloorTexture(), []);
  const wallMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: WALL_COLOR, roughness: 0.92 }), []);
  const ceilingMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#EFE7DA", emissive: "#E8DDCB", emissiveIntensity: 0.16, roughness: 0.95 }),
    [],
  );
  const trimMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: TRIM_COLOR, roughness: 0.6 }), []);
  const floorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: floorTexture,
        color: "#C29F7C",
        roughness: 0.42,
        metalness: 0.02,
        envMapIntensity: 0.6,
      }),
    [floorTexture],
  );
  const skyMaterial = useMemo(() => new THREE.MeshBasicMaterial({ map: getDuskTexture(), toneMapped: false }), []);
  const downlightMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#FFF4E2", toneMapped: false }),
    [],
  );

  const width = ROOM.maxX - ROOM.minX;
  const depth = ROOM.maxZ - ROOM.minZ;
  const centerX = (ROOM.maxX + ROOM.minX) / 2;
  const centerZ = (ROOM.maxZ + ROOM.minZ) / 2;
  const shadowSize = quality === "high" ? 2048 : 1024;

  return (
    <group>
      <SceneEnvironment />

      {/* Evening: cool dusk from outside, warm lamplight inside */}
      <hemisphereLight args={["#B9C3D8", "#5E4636", 0.5]} />
      <ambientLight intensity={0.1} color="#ffe9cf" />
      <directionalLight
        position={[-14, 7.5, 3.2]}
        intensity={0.55}
        color="#A9BCE0"
        castShadow={quality !== "low"}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={quality === "high" ? 6 : 3}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={34}
      />
      {/* Soft fill from the front of the room */}
      <directionalLight position={[2, 4, 9]} intensity={0.5} color="#FFD7AE" />
      {/* Warm room glow from the ceiling downlights */}
      <pointLight position={[-1.2, ROOM.height - 0.4, 0.6]} intensity={2.4} distance={8} decay={1.6} color="#FFC98F" />
      <pointLight position={[1.6, ROOM.height - 0.4, 0.6]} intensity={2.4} distance={8} decay={1.6} color="#FFC98F" />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, 0, centerZ]} material={floorMaterial} receiveShadow>
        <planeGeometry args={[width, depth]} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[centerX, ROOM.height, centerZ]} material={ceilingMaterial}>
        <planeGeometry args={[width, depth]} />
      </mesh>
      {/* Ceiling beam over the reading area */}
      <mesh position={[centerX, ROOM.height - 0.16, ROOM.minZ + 1.4]} material={ceilingMaterial} castShadow>
        <boxGeometry args={[width, 0.32, 0.4]} />
      </mesh>
      {/* Recessed downlights */}
      {[-3.6, -1.2, 1.2, 3.6].flatMap((x) =>
        [0.8, 3.6].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, ROOM.height - 0.005, z]} rotation={[Math.PI / 2, 0, 0]} material={downlightMaterial}>
            <circleGeometry args={[0.07, 24]} />
          </mesh>
        )),
      )}

      {/* Back wall (the window takes the right-hand bay) */}
      <mesh position={[(ROOM.minX + NOOK.windowLeft) / 2, ROOM.height / 2, ROOM.minZ]} material={wallMaterial} receiveShadow>
        <planeGeometry args={[NOOK.windowLeft - ROOM.minX, ROOM.height]} />
      </mesh>
      <ReadingNook wallMaterial={wallMaterial} />
      {/* Right wall (behind the architectural library) */}
      <mesh position={[ROOM.maxX, ROOM.height / 2, centerZ]} rotation={[0, -Math.PI / 2, 0]} material={wallMaterial} receiveShadow>
        <planeGeometry args={[depth, ROOM.height]} />
      </mesh>
      {/* Front wall */}
      <mesh position={[centerX, ROOM.height / 2, ROOM.maxZ]} rotation={[0, Math.PI, 0]} material={wallMaterial}>
        <planeGeometry args={[width, ROOM.height]} />
      </mesh>
      <LeftWallWithWindows material={wallMaterial} />

      {/* Skirting */}
      <mesh position={[(NOOK.bookcaseRight + NOOK.windowLeft) / 2, 0.04, ROOM.minZ + 0.008]} material={trimMaterial}>
        <boxGeometry args={[NOOK.windowLeft - NOOK.bookcaseRight, 0.08, 0.016]} />
      </mesh>

      {/* Daylight backdrop outside the windows */}
      <mesh position={[ROOM.minX - 3.5, 2.6, centerZ]} rotation={[0, Math.PI / 2, 0]} material={skyMaterial}>
        <planeGeometry args={[depth + 10, 8]} />
      </mesh>

      {/* Warm cove light along the ceiling beam */}
      <LedStrip
        index={CROWN_STRIP}
        length={width - 0.4}
        position={[centerX, ROOM.height - 0.33, ROOM.minZ + 1.2]}
        glow={[
          {
            position: [(NOOK.bookcaseRight + NOOK.windowLeft) / 2, ROOM.height - 0.62, ROOM.minZ + 0.004],
            size: [NOOK.windowLeft - NOOK.bookcaseRight, 0.9],
            strength: 0.32,
          },
        ]}
        phase={0.5}
        hideBar
      />
    </group>
  );
};
