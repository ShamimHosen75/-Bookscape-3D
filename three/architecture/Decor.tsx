"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { DecorItem } from "./libraryLayout";

const vaseGeometry = (() => {
  let geometry: THREE.LatheGeometry | null = null;
  return () => {
    if (geometry) return geometry;
    const points = [
      [0, 0],
      [0.05, 0],
      [0.065, 0.03],
      [0.075, 0.09],
      [0.06, 0.16],
      [0.032, 0.2],
      [0.03, 0.24],
      [0.038, 0.255],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    geometry = new THREE.LatheGeometry(points, 40);
    return geometry;
  };
})();

const materialCache = new Map<string, THREE.MeshStandardMaterial>();
const decorMaterial = (color: string, metallic = false) => {
  const key = `${color}-${metallic}`;
  let material = materialCache.get(key);
  if (!material) {
    material = new THREE.MeshStandardMaterial({
      color,
      roughness: metallic ? 0.28 : 0.35,
      metalness: metallic ? 0.9 : 0,
      side: THREE.DoubleSide,
    });
    materialCache.set(key, material);
  }
  return material;
};

/** Small ceramics, bronze objects and frames that make the shelves feel curated. */
export const Decor = ({ item }: { item: DecorItem }) => {
  const metallic = item.color === "#B68A58";
  const material = decorMaterial(item.color, metallic);
  const art = useMemo(() => decorMaterial("#C9B8A3"), []);

  switch (item.kind) {
    case "vase":
      return <mesh geometry={vaseGeometry()} material={material} position={item.position} scale={item.scale} castShadow receiveShadow />;
    case "sphere":
      return (
        <mesh position={[item.position[0], item.position[1] + 0.06 * item.scale, item.position[2]]} material={material} scale={item.scale} castShadow>
          <sphereGeometry args={[0.06, 32, 16]} />
        </mesh>
      );
    case "bowl":
      return (
        <mesh position={[item.position[0], item.position[1] + 0.045 * item.scale, item.position[2]]} rotation={[Math.PI, 0, 0]} material={material} scale={item.scale} castShadow>
          <sphereGeometry args={[0.08, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      );
    case "bookend":
      return (
        <group position={item.position}>
          <mesh position={[0, 0.005, 0]} material={material} castShadow>
            <boxGeometry args={[0.08, 0.01, 0.12]} />
          </mesh>
          <mesh position={[-0.035, 0.09, 0]} material={material} castShadow>
            <boxGeometry args={[0.01, 0.18, 0.12]} />
          </mesh>
        </group>
      );
    case "frame":
      return (
        <group position={item.position} rotation={[-0.08, 0, 0]}>
          <mesh position={[0, 0.2, 0]} material={material} castShadow>
            <boxGeometry args={[0.3, 0.38, 0.02]} />
          </mesh>
          <mesh position={[0, 0.2, 0.011]} material={decorMaterial("#F7F7F5")}>
            <planeGeometry args={[0.24, 0.32]} />
          </mesh>
          <mesh position={[0, 0.2, 0.012]} material={art}>
            <circleGeometry args={[0.07, 32]} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
};
