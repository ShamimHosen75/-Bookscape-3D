"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { getGlowTexture } from "@/three/materials/textures";
import { stripColor, stripLevel } from "./lightState";

let areaLightsReady = false;
export const ensureAreaLights = () => {
  if (!areaLightsReady) {
    RectAreaLightUniformsLib.init();
    areaLightsReady = true;
  }
};

type LedStripProps = {
  index: number;
  /** Strip length. */
  length: number;
  /** Position of the LED bar itself. */
  position: [number, number, number];
  /** Glow plane: where it sits, its size and orientation (defaults: on a wall facing +z, spilling downwards). */
  glow?: {
    position: [number, number, number];
    size: [number, number];
    rotation?: [number, number, number];
    strength?: number;
  }[];
  /** Adds a real RectAreaLight (desktop quality) shining in the given direction. */
  areaLight?: { intensity: number; height?: number; lookAt: [number, number, number] } | null;
  rotation?: [number, number, number];
  phase?: number;
  /** Render only the light spill, not the visible LED bar. */
  hideBar?: boolean;
};

/**
 * A linear LED strip: a bright emissive bar, additive light spill on nearby
 * surfaces and (optionally) a physically based rect-area light. Colour and
 * brightness are read every frame from the shared `lightState`, so the GSAP
 * light controller can animate power-on sweeps and RGB waves cheaply.
 */
export const LedStrip = ({ index, length, position, glow = [], areaLight, rotation, phase, hideBar = false }: LedStripProps) => {
  const barMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000000", toneMapped: false }), []);
  const glowMaterials = useMemo(
    () =>
      glow.map(
        () =>
          new THREE.MeshBasicMaterial({
            // The glow gradient drives alpha: light tints the surface toward the LED colour,
            // which reads as light even on near-white walls (additive would just clip to white).
            alphaMap: getGlowTexture(),
            color: "#000000",
            transparent: true,
            opacity: 0,
            depthWrite: false,
            toneMapped: false,
          }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [glow.length],
  );
  const glowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lightRef = useRef<THREE.RectAreaLight>(null);
  const color = useMemo(() => new THREE.Color(), []);

  if (areaLight) ensureAreaLights();

  useEffect(() => {
    if (lightRef.current && areaLight) lightRef.current.lookAt(...areaLight.lookAt);
  }, [areaLight]);

  useEffect(
    () => () => {
      barMaterial.dispose();
      glowMaterials.forEach((material) => material.dispose());
    },
    [barMaterial, glowMaterials],
  );

  useFrame(() => {
    const level = stripLevel(index);
    stripColor(index, color, phase);
    barMaterial.color.copy(color).multiplyScalar(0.12 + level * 1.1);
    glowMaterials.forEach((material, i) => {
      const strength = glow[i]?.strength ?? 0.55;
      material.color.copy(color);
      material.opacity = level * strength;
      const mesh = glowRefs.current[i];
      if (mesh) mesh.visible = level > 0.002;
    });
    if (lightRef.current && areaLight) {
      lightRef.current.color.copy(color);
      lightRef.current.intensity = level * areaLight.intensity;
      lightRef.current.visible = level > 0.002;
    }
  });

  return (
    <group>
      <mesh position={position} rotation={rotation} material={barMaterial} visible={!hideBar}>
        <boxGeometry args={[length, 0.008, 0.008]} />
      </mesh>
      {glow.map((entry, i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            glowRefs.current[i] = mesh;
          }}
          position={entry.position}
          rotation={entry.rotation}
          material={glowMaterials[i]}
          renderOrder={2}
        >
          <planeGeometry args={entry.size} />
        </mesh>
      ))}
      {areaLight ? (
        <rectAreaLight
          ref={lightRef}
          position={position}
          width={length}
          height={areaLight.height ?? 0.06}
          intensity={0}
        />
      ) : null}
    </group>
  );
};
