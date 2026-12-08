"use client";

import { useEffect } from "react";
import { useLibraryStore } from "@/store/useLibraryStore";

type Options = { onToggleFullscreen: () => void };

/**
 * ← / →  previous / next book        ↑ / ↓  previous / next category
 * Enter   open preview                W / S  wall / shelf mode
 * L       cycle lights                F      fullscreen
 * B       flip the book               Esc    close preview / leave section
 */
export const useKeyboardNavigation = ({ onToggleFullscreen }: Options) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (element && (element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName))) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const store = useLibraryStore.getState();

      if (store.previewOpen) {
        if (event.key === "Escape") store.setPreviewOpen(false);
        return;
      }
      // Let focused buttons handle their own activation keys.
      const onButton = element?.tagName === "BUTTON";

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          store.step(1);
          break;
        case "ArrowLeft":
          event.preventDefault();
          store.step(-1);
          break;
        case "ArrowDown":
          event.preventDefault();
          store.stepCategory(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          store.stepCategory(-1);
          break;
        case "Enter":
          if (onButton) return;
          event.preventDefault();
          store.setPreviewOpen(true);
          break;
        case "w":
        case "W":
          store.setMode("wall");
          break;
        case "s":
        case "S":
          store.setMode("shelf");
          break;
        case "l":
        case "L":
          store.cycleLightMode();
          break;
        case "f":
        case "F":
          onToggleFullscreen();
          break;
        case "b":
        case "B":
          if (store.mode === "wall") store.toggleFlip();
          break;
        case "Escape":
          if (store.mode === "shelf" && store.shelfFocus) store.setShelfFocus(null);
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onToggleFullscreen]);
};
