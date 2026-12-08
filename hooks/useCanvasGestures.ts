"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { presentationState } from "@/three/interactions/presentationState";
import { cameraState } from "@/three/scene/cameraState";
import { setCursor } from "@/three/interactions/cursor";
import { clamp } from "@/utils/math";

/**
 * Mouse-drag, touch-swipe and wheel navigation for the 3D canvas.
 * WALL mode: horizontal drag/wheel steps through the gallery; dragging the
 * hero book rotates it. SHELF mode: drag/wheel pans along the library.
 */
export const useCanvasGestures = (target: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const element = target.current;
    if (!element) return;

    let pointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let accumulated = 0;
    let rotating = false;
    let wheelAccumulated = 0;
    let wheelLock = 0;
    let springBack: gsap.core.Tween | null = null;

    const stepThreshold = () => (useSettingsStore.getState().isCompact ? 46 : 84);

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      accumulated = 0;
      const { mode } = useLibraryStore.getState();
      rotating = mode === "wall" && presentationState.pointerOnBook;
      if (rotating) {
        springBack?.kill();
        presentationState.dragging = true;
        setCursor("grabbing");
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      const store = useLibraryStore.getState();

      if (rotating) {
        presentationState.yaw = clamp(presentationState.yaw + dx * 0.012, -1.6, 1.6);
        presentationState.pitch = clamp(presentationState.pitch + dy * 0.004, -0.35, 0.35);
        return;
      }

      if (store.mode === "wall") {
        accumulated += dx;
        const threshold = stepThreshold();
        while (accumulated > threshold) {
          store.step(-1);
          accumulated -= threshold;
        }
        while (accumulated < -threshold) {
          useLibraryStore.getState().step(1);
          accumulated += threshold;
        }
      } else {
        const pan = clamp(store.shelfPan - dx * cameraState.worldPerPixel, cameraState.panMin, cameraState.panMax);
        store.setShelfPan(pan);
      }
    };

    const endPointer = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      pointerId = null;
      if (rotating) {
        rotating = false;
        presentationState.dragging = false;
        setCursor("grab");
        presentationState.lastInteraction = performance.now();
        springBack = gsap.to(presentationState, { yaw: 0, pitch: 0, delay: 3, duration: 1.4, ease: "power2.inOut" });
      }
      presentationState.pointerOnBook = false;
    };

    const onWheel = (event: WheelEvent) => {
      const store = useLibraryStore.getState();
      if (store.previewOpen) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (store.mode === "wall") {
        const now = performance.now();
        if (now < wheelLock) return;
        wheelAccumulated += delta;
        if (Math.abs(wheelAccumulated) > 40) {
          store.step(wheelAccumulated > 0 ? 1 : -1);
          wheelAccumulated = 0;
          wheelLock = now + 180;
        }
      } else {
        const pan = clamp(store.shelfPan + delta * 0.0035, cameraState.panMin, cameraState.panMax);
        store.setShelfPan(pan);
      }
    };

    element.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endPointer);
    window.addEventListener("pointercancel", endPointer);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      springBack?.kill();
      element.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endPointer);
      window.removeEventListener("pointercancel", endPointer);
      element.removeEventListener("wheel", onWheel);
    };
  }, [target]);
};
