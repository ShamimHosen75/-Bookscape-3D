"use client";

import { create } from "zustand";

export type Quality = "high" | "medium" | "low";

type SettingsState = {
  quality: Quality;
  reducedMotion: boolean;
  isTouch: boolean;
  isCompact: boolean;
  setQuality: (quality: Quality) => void;
  setEnvironment: (env: Partial<Pick<SettingsState, "reducedMotion" | "isTouch" | "isCompact" | "quality">>) => void;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  quality: "high",
  reducedMotion: false,
  isTouch: false,
  isCompact: false,
  setQuality: (quality) => set({ quality }),
  setEnvironment: (env) => set(env),
}));
