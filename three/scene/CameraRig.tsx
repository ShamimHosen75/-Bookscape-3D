"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { damp, dampVector } from "@/utils/math";
import { BACK_WALL_Z, LIBRARY, LIBRARY_FRONT_X, ROOM, cellForCategory, libraryWidth } from "./layout";
import { cameraState } from "./cameraState";

const WALL_TARGET_Y = 1.74;

/**
 * Cinematic camera. Each frame it computes the ideal pose for the current
 * mode (fitted to the viewport aspect), then either follows a GSAP-driven arc
 * during Wall ⇄ Shelf transitions or eases toward it for pans and focus changes.
 */
export const CameraRig = () => {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const mode = useLibraryStore((state) => state.mode);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const isTouch = useSettingsStore((state) => state.isTouch);

  const lookAt = useRef(new THREE.Vector3(0, WALL_TARGET_Y, BACK_WALL_Z));
  const transition = useRef({ progress: 1, startPosition: new THREE.Vector3(), startTarget: new THREE.Vector3() });
  const desiredPosition = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const parallax = useRef(new THREE.Vector2());
  const firstFrame = useRef(true);

  useEffect(() => {
    if (firstFrame.current) return;
    const state = transition.current;
    state.startPosition.copy(camera.position);
    state.startTarget.copy(lookAt.current);
    state.progress = 0;
    const tween = gsap.to(state, {
      progress: 1,
      duration: reducedMotion ? 0.35 : 1.9,
      ease: "power3.inOut",
    });
    return () => {
      tween.kill();
    };
  }, [mode, camera, reducedMotion]);

  // On narrow portrait screens the info card covers the lower third, so shift
  // the projection centre upwards to keep the books clear of it.
  const size = useThree((state) => state.size);
  useEffect(() => {
    if (size.width < size.height) camera.setViewOffset(size.width, size.height, 0, size.height * 0.13, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((state, delta) => {
    const { shelfFocus, shelfPan } = useLibraryStore.getState();
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const tanHalf = Math.tan(vFov / 2);
    const aspect = camera.aspect;
    const compact = aspect < 1;

    if (mode === "wall") {
      const fitHeight = compact ? 3.6 : 4.75;
      const fitWidth = compact ? 3.3 : 6.6;
      const distance = Math.max(fitHeight / 2 / tanHalf, fitWidth / 2 / (tanHalf * aspect));
      const z = Math.min(BACK_WALL_Z + distance, ROOM.maxZ - 0.25);
      desiredTarget.set(0, WALL_TARGET_Y, BACK_WALL_Z);
      desiredPosition.set(0, compact ? 1.9 : 1.86, z);
      cameraState.panMin = 0;
      cameraState.panMax = 0;
    } else {
      const focusCell = shelfFocus ? cellForCategory(shelfFocus) : null;
      const fitHeight = focusCell ? 2.5 : compact ? 4.2 : 5.1;
      const fitWidth = focusCell ? focusCell.width * (compact ? 1.25 : 2.6) : compact ? 3.4 : libraryWidth + 0.4;
      const distance = Math.min(Math.max(fitHeight / 2 / tanHalf, fitWidth / 2 / (tanHalf * aspect)), LIBRARY_FRONT_X - ROOM.minX - 0.6);
      const visibleHalfWidth = distance * tanHalf * aspect;
      const centerZ = LIBRARY.centerZ + (focusCell ? focusCell.x : 0);
      const libraryHalf = libraryWidth / 2 + 0.2;
      // Pan limits keep the view on the library.
      const minZ = LIBRARY.centerZ - libraryHalf + visibleHalfWidth;
      const maxZ = LIBRARY.centerZ + libraryHalf - visibleHalfWidth;
      cameraState.panMin = Math.min(0, minZ - centerZ);
      cameraState.panMax = Math.max(0, maxZ - centerZ);
      cameraState.worldPerPixel = (visibleHalfWidth * 2) / state.size.width;
      const pan = THREE.MathUtils.clamp(shelfPan, cameraState.panMin, cameraState.panMax);
      const targetY = focusCell ? focusCell.floorY + focusCell.height * 0.5 + 0.04 : 2.28;
      desiredTarget.set(LIBRARY_FRONT_X, targetY, centerZ + pan);
      desiredPosition.set(LIBRARY_FRONT_X - distance, targetY + (focusCell ? 0.12 : 0.05), centerZ + pan);
    }

    // Subtle pointer parallax for depth (desktop only).
    if (!isTouch && !reducedMotion) {
      parallax.current.x = damp(parallax.current.x, state.pointer.x, 2.5, delta);
      parallax.current.y = damp(parallax.current.y, state.pointer.y, 2.5, delta);
      if (mode === "wall") {
        desiredPosition.x += parallax.current.x * 0.22;
        desiredPosition.y += parallax.current.y * 0.1;
      } else {
        desiredPosition.z += parallax.current.x * 0.12;
        desiredPosition.y += parallax.current.y * 0.08;
      }
    }

    if (firstFrame.current) {
      camera.position.copy(desiredPosition);
      lookAt.current.copy(desiredTarget);
      firstFrame.current = false;
    } else if (transition.current.progress < 1) {
      const t = transition.current.progress;
      camera.position.lerpVectors(transition.current.startPosition, desiredPosition, t);
      lookAt.current.lerpVectors(transition.current.startTarget, desiredTarget, t);
      // Arc outwards and slightly up for a cinematic swing.
      const arc = Math.sin(Math.PI * t);
      camera.position.y += arc * 0.25;
      camera.position.z += arc * (mode === "shelf" ? 0.9 : 0.6);
      camera.position.x -= arc * 0.4;
    } else {
      const speed = reducedMotion ? 20 : 3.2;
      dampVector(camera.position, desiredPosition, speed, delta);
      dampVector(lookAt.current, desiredTarget, speed, delta);
    }

    camera.lookAt(lookAt.current);
  });

  return null;
};
