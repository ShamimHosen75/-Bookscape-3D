"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { books } from "@/data/books.ts";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore, type Quality } from "@/store/useSettingsStore";
import { LibraryBookcase, RowAreaLights } from "@/three/architecture/LibraryBookcase";
import { LightingController } from "@/three/animations/LightingController";
import { FloatingShelf } from "@/three/bookshelf/FloatingShelf";
import { WallGallery } from "@/three/books/WallGallery";
import { Furniture } from "@/three/environment/Furniture";
import { Room } from "@/three/environment/Room";
import { preloadBookTextures } from "@/three/materials/bookMaterials";
import { loadingManager, setMaxAnisotropy } from "@/three/materials/textures";
import { CameraRig } from "./CameraRig";

const DPR: Record<Quality, [number, number]> = {
  high: [1, 2],
  medium: [1, 1.5],
  low: [0.8, 1.15],
};

/** Hooks the shared texture loading manager to the loading screen. */
const Preloader = () => {
  useEffect(() => {
    const store = useLibraryStore.getState();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.setTimeout(() => useLibraryStore.getState().setReady(), 150);
    };
    loadingManager.onProgress = (_url, loaded, total) => {
      store.setLoadProgress(total ? loaded / total : 1);
    };
    loadingManager.onLoad = finish;
    loadingManager.onError = (url) => console.warn(`[Shamim's BookScape] failed to load ${url}`);
    preloadBookTextures(books);
    // Never hold the visitor for long: any textures still loading stream in behind the reveal.
    const timeout = window.setTimeout(finish, 3000);
    return () => window.clearTimeout(timeout);
  }, []);
  return null;
};

/** Steps render quality down when the frame rate stays low. */
const AdaptiveQuality = () => {
  const setDpr = useThree((state) => state.setDpr);
  const quality = useSettingsStore((state) => state.quality);
  const samples = useRef({ time: 0, frames: 0, strikes: 0 });

  useEffect(() => {
    const [min, max] = DPR[quality];
    setDpr(Math.min(window.devicePixelRatio, max) || min);
  }, [quality, setDpr]);

  useFrame((_, delta) => {
    const sample = samples.current;
    sample.time += delta;
    sample.frames += 1;
    if (sample.time < 2.5) return;
    const fps = sample.frames / sample.time;
    sample.time = 0;
    sample.frames = 0;
    if (!useLibraryStore.getState().ready || document.hidden) return;
    if (fps < 38) sample.strikes += 1;
    else sample.strikes = Math.max(0, sample.strikes - 1);
    if (sample.strikes >= 2) {
      sample.strikes = 0;
      const current = useSettingsStore.getState().quality;
      if (current === "high") useSettingsStore.getState().setQuality("medium");
      else if (current === "medium") useSettingsStore.getState().setQuality("low");
    }
  });
  return null;
};

const SceneContents = () => {
  const quality = useSettingsStore((state) => state.quality);
  return (
    <>
      <Room />
      <Furniture />
      <FloatingShelf />
      <WallGallery />
      <LibraryBookcase />
      {quality === "high" ? <RowAreaLights /> : null}
      <CameraRig />
      <LightingController />
    </>
  );
};

export const Experience = () => {
  const quality = useSettingsStore((state) => state.quality);
  const isCompact = useSettingsStore((state) => state.isCompact);
  // The reader covers the room with a blurred backdrop: pause the 3D render so the book animates at full frame rate.
  const readerOpen = useLibraryStore((state) => state.previewOpen);

  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={readerOpen ? "never" : "always"}
      dpr={DPR[quality]}
      shadows={quality === "low" ? false : { type: THREE.PCFShadowMap }}
      camera={{ fov: isCompact ? 50 : 42, near: 0.05, far: 60, position: [0, 1.9, 4] }}
      gl={{
        antialias: quality !== "low",
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
        toneMappingExposure: 1.0,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl, scene }) => {
        setMaxAnisotropy(gl.capabilities.getMaxAnisotropy());
        scene.background = new THREE.Color("#1C2230");
      }}
    >
      <Suspense fallback={null}>
        <Preloader />
        <SceneContents />
        <AdaptiveQuality />
      </Suspense>
    </Canvas>
  );
};

export default Experience;
