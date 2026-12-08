"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { getRadialShadowTexture } from "@/three/materials/textures";
import { ROOM } from "@/three/scene/layout";
import { useSettingsStore } from "@/store/useSettingsStore";

const useMaterials = () =>
  useMemo(
    () => ({
      fabric: new THREE.MeshStandardMaterial({ color: "#D8D0C2", roughness: 0.95 }),
      brass: new THREE.MeshStandardMaterial({ color: "#B08A55", roughness: 0.28, metalness: 0.95 }),
      walnut: new THREE.MeshStandardMaterial({ color: "#3B2A1E", roughness: 0.5 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#d8d8d8", roughness: 0.18, metalness: 1 }),
      white: new THREE.MeshStandardMaterial({ color: "#F7F7F5", roughness: 0.35 }),
      lacquer: new THREE.MeshStandardMaterial({ color: "#F0EEE8", roughness: 0.4 }),
      charcoal: new THREE.MeshStandardMaterial({ color: "#202020", roughness: 0.5 }),
      bronze: new THREE.MeshStandardMaterial({ color: "#B68A58", roughness: 0.35, metalness: 0.85 }),
      rug: new THREE.MeshStandardMaterial({ color: "#8C7A66", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#4F6F45", roughness: 0.7, side: THREE.DoubleSide }),
      basket: new THREE.MeshStandardMaterial({ color: "#B79D78", roughness: 0.95 }),
      shade: new THREE.MeshStandardMaterial({
        color: "#F6EBDD",
        emissive: "#FFD9A0",
        emissiveIntensity: 0.55,
        roughness: 0.8,
        side: THREE.DoubleSide,
      }),
      shadow: new THREE.MeshBasicMaterial({
        map: getRadialShadowTexture(),
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        color: "#000000",
      }),
    }),
    [],
  );

/** Minimal lounge chair inspired by modern Scandinavian reading chairs. */
const LoungeChair = ({ materials, position, rotation }: { materials: ReturnType<typeof useMaterials>; position: [number, number, number]; rotation: number }) => {
  const seatShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.36, 0);
    shape.lineTo(0.36, 0);
    shape.quadraticCurveTo(0.42, 0, 0.42, 0.06);
    shape.lineTo(0.42, 0.62);
    shape.quadraticCurveTo(0.42, 0.68, 0.36, 0.68);
    shape.lineTo(-0.36, 0.68);
    shape.quadraticCurveTo(-0.42, 0.68, -0.42, 0.62);
    shape.lineTo(-0.42, 0.06);
    shape.quadraticCurveTo(-0.42, 0, -0.36, 0);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 });
  }, []);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={seatShape} material={materials.fabric} position={[0, 0.42, 0.34]} rotation={[-Math.PI / 2 + 0.08, 0, 0]} castShadow receiveShadow />
      <mesh geometry={seatShape} material={materials.fabric} position={[0, 0.45, -0.36]} rotation={[-0.28, 0, 0]} scale={[1, 0.95, 1]} castShadow />
      {/* swivel base */}
      <mesh position={[0, 0.22, 0]} material={materials.chrome} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.4, 16]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.2, 0.025, Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.2]} rotation={[0, -((i * Math.PI) / 2 + Math.PI / 4), 0]} material={materials.chrome} castShadow>
          <boxGeometry args={[0.42, 0.02, 0.035]} />
        </mesh>
      ))}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.shadow}>
        <planeGeometry args={[1.4, 1.4]} />
      </mesh>
    </group>
  );
};

const CoffeeTable = ({ materials, position }: { materials: ReturnType<typeof useMaterials>; position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.36, 0]} material={materials.white} castShadow receiveShadow>
      <cylinderGeometry args={[0.72, 0.72, 0.045, 64]} />
    </mesh>
    <mesh position={[0, 0.18, 0]} material={materials.white} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 0.34, 32]} />
    </mesh>
    <mesh position={[0, 0.012, 0]} material={materials.white}>
      <cylinderGeometry args={[0.32, 0.32, 0.024, 48]} />
    </mesh>
    {/* small reading stack + object */}
    <mesh position={[0.18, 0.405, 0.08]} rotation={[0, 0.3, 0]} material={materials.charcoal} castShadow>
      <boxGeometry args={[0.24, 0.045, 0.17]} />
    </mesh>
    <mesh position={[0.2, 0.44, 0.07]} rotation={[0, 0.5, 0]} material={materials.lacquer} castShadow>
      <boxGeometry args={[0.2, 0.03, 0.14]} />
    </mesh>
    <mesh position={[-0.28, 0.46, -0.1]} material={materials.bronze} castShadow>
      <sphereGeometry args={[0.08, 32, 16]} />
    </mesh>
    <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.shadow}>
      <planeGeometry args={[2.1, 2.1]} />
    </mesh>
  </group>
);

const ArcLamp = ({ materials, position, rotation }: { materials: ReturnType<typeof useMaterials>; position: [number, number, number]; rotation: number }) => {
  const curve = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CubicBezierCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 2.2, 0), new THREE.Vector3(0.6, 2.4, 0), new THREE.Vector3(1.1, 1.95, 0)),
        48,
        0.012,
        8,
      ),
    [],
  );
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.04, 0]} material={materials.charcoal} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.08, 32]} />
      </mesh>
      <mesh geometry={curve} material={materials.brass} castShadow />
      <mesh position={[1.1, 1.88, 0]} material={materials.shade} castShadow>
        <cylinderGeometry args={[0.06, 0.2, 0.16, 32, 1, true]} />
      </mesh>
      <pointLight position={[1.1, 1.7, 0]} intensity={3.4} distance={4.5} decay={1.8} color="#FFC98A" castShadow={false} />
      <mesh position={[1.1, 1.81, 0]}>
        <sphereGeometry args={[0.035, 16, 8]} />
        <meshBasicMaterial color="#FFE2B0" toneMapped={false} />
      </mesh>
    </group>
  );
};

const Plant = ({ materials, position }: { materials: ReturnType<typeof useMaterials>; position: [number, number, number] }) => {
  const leaves = useMemo(() => {
    const result: { position: [number, number, number]; rotation: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.3;
      const height = 0.55 + (i % 5) * 0.16;
      result.push({
        position: [Math.cos(angle) * 0.16, height, Math.sin(angle) * 0.16],
        rotation: [0.5 + (i % 4) * 0.12, -angle + Math.PI / 2, 0.2],
        scale: 0.8 + (i % 4) * 0.12,
      });
    }
    return result;
  }, []);
  const leafGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.14, 0.18, 0, 0.42);
    shape.quadraticCurveTo(-0.14, 0.18, 0, 0);
    return new THREE.ShapeGeometry(shape, 8);
  }, []);
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} material={materials.basket} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.19, 0.4, 32]} />
      </mesh>
      {leaves.map((leaf, i) => (
        <group key={i} position={leaf.position} rotation={leaf.rotation} scale={leaf.scale}>
          <mesh geometry={leafGeometry} material={materials.leaf} castShadow />
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos(i * 2) * 0.06, 0.55, Math.sin(i * 2) * 0.06]} material={materials.leaf}>
          <cylinderGeometry args={[0.008, 0.01, 0.5, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/** Small walnut side table on slim brass legs, with a mug and a book. */
const SideTable = ({ materials, position }: { materials: ReturnType<typeof useMaterials>; position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.52, 0]} material={materials.walnut} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.26, 0.03, 48]} />
    </mesh>
    {[0, 1, 2].map((i) => {
      const angle = (i / 3) * Math.PI * 2;
      return (
        <mesh
          key={i}
          position={[Math.cos(angle) * 0.13, 0.26, Math.sin(angle) * 0.13]}
          rotation={[Math.sin(angle) * 0.14, 0, -Math.cos(angle) * 0.14]}
          material={materials.brass}
          castShadow
        >
          <cylinderGeometry args={[0.008, 0.008, 0.52, 8]} />
        </mesh>
      );
    })}
    <mesh position={[0.05, 0.555, 0.04]} rotation={[0, 0.4, 0]} material={materials.charcoal} castShadow>
      <boxGeometry args={[0.2, 0.035, 0.14]} />
    </mesh>
    <mesh position={[-0.11, 0.58, -0.06]} material={materials.lacquer} castShadow>
      <cylinderGeometry args={[0.04, 0.035, 0.09, 24]} />
    </mesh>
    <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.shadow}>
      <planeGeometry args={[0.9, 0.9]} />
    </mesh>
  </group>
);

export const Furniture = () => {
  const materials = useMaterials();

  return (
    <group>
      <mesh position={[3.9, 0.004, -1.75]} rotation={[-Math.PI / 2, 0, 0.08]} material={materials.rug} receiveShadow>
        <planeGeometry args={[2.6, 1.9]} />
      </mesh>
      <LoungeChair materials={materials} position={[3.75, 0, -1.75]} rotation={-0.5} />
      <SideTable materials={materials} position={[4.75, 0, -2.25]} />
      <group scale={0.86}>
        <ArcLamp materials={materials} position={[2.95 / 0.86, 0, -2.5 / 0.86]} rotation={0} />
      </group>
      <Plant materials={materials} position={[6.05, 0, ROOM.minZ + 0.5]} />
    </group>
  );
};
