"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { BookDetails } from "@/components/book-details/BookDetails";
import { ShelfHud } from "@/components/bookshelf/ShelfHud";
import { ShelfTooltip } from "@/components/bookshelf/ShelfTooltip";
import { CategoryBar } from "@/components/category/CategoryBar";
import { GalleryNav } from "@/components/gallery/GalleryNav";
import { Header } from "@/components/header/Header";
import { PreviewModal } from "@/components/modal/PreviewModal";
import { ControlDock } from "@/components/ui/ControlDock";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useCanvasGestures } from "@/hooks/useCanvasGestures";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useLibraryStore } from "@/store/useLibraryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { detectQuality, isCompactViewport, isTouchDevice, prefersReducedMotion } from "@/utils/device";

// The WebGL scene is client-only: it never renders on the server.
const Experience = dynamic(() => import("@/three/scene/Experience"), { ssr: false });

const supportsWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
};

const WebGLFallback = () => (
  <div className="absolute inset-0 grid place-items-center bg-ivory p-8 text-center">
    <div className="max-w-sm">
      <div className="eyebrow text-charcoal/50">3D unavailable</div>
      <p className="mt-3 font-display text-2xl">Your browser can’t display the 3D library.</p>
      <p className="mt-3 text-sm text-charcoal/60">Please enable hardware acceleration or try a recent version of Chrome, Safari, Firefox or Edge.</p>
    </div>
  </div>
);

export const AppShell = () => {
  const surface = useRef<HTMLDivElement>(null);
  const [sceneState, setSceneState] = useState<"pending" | "ready" | "unsupported">("pending");
  const { isFullscreen, toggle, supported } = useFullscreen();

  useCanvasGestures(surface);
  useKeyboardNavigation({ onToggleFullscreen: toggle });

  // Device heuristics + wait for web fonts so canvas-drawn signage uses them.
  useEffect(() => {
    const settings = useSettingsStore.getState();
    const applyViewport = () => settings.setEnvironment({ isCompact: isCompactViewport() });
    settings.setEnvironment({
      quality: detectQuality(),
      reducedMotion: prefersReducedMotion(),
      isTouch: isTouchDevice(),
      isCompact: isCompactViewport(),
    });
    window.addEventListener("resize", applyViewport);

    if (!supportsWebGL()) {
      setSceneState("unsupported");
      useLibraryStore.getState().setReady();
      return () => window.removeEventListener("resize", applyViewport);
    }
    const fonts = Promise.all([
      document.fonts.load('600 64px "Inter Variable"'),
      document.fonts.load('italic 400 34px "Playfair Display"'),
    ]).catch(() => undefined);
    const timeout = new Promise((resolve) => window.setTimeout(resolve, 1500));
    Promise.race([fonts, timeout]).then(() => setSceneState("ready"));
    return () => window.removeEventListener("resize", applyViewport);
  }, []);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-ivory select-none">
      <div ref={surface} className="scene-surface absolute inset-0">
        {sceneState === "ready" ? <Experience /> : null}
        {sceneState === "unsupported" ? <WebGLFallback /> : null}
      </div>

      {/* subtle vignette framing the installation */}
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(120%_90%_at_50%_45%,transparent_60%,rgba(32,32,32,0.10)_100%)]" />

      <Header />
      <ShelfHud />
      <GalleryNav />
      <BookDetails />
      <CategoryBar />
      <ControlDock isFullscreen={isFullscreen} onToggleFullscreen={toggle} fullscreenSupported={supported} />
      <ShelfTooltip />
      <PreviewModal />
      <CustomCursor />
      <LoadingScreen />
    </main>
  );
};
