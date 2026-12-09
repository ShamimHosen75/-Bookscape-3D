import * as THREE from "three";

/**
 * Mutable lighting state shared between the GSAP light controller and the
 * per-frame readers (LED strips, glows, area lights). Kept outside React so
 * animating dozens of strips never triggers a re-render.
 */

export const STRIP_COUNT = 33;
export const FLOATING_STRIP = 0;
export const PLINTH_STRIP = 25;
export const CROWN_STRIP = 26;
/** Six strips under the shelves of the walnut bookcase beside the book wall. */
export const NOOK_STRIP_START = 27;
export const NOOK_STRIP_COUNT = 6;

export const lightState = {
  /** 0..1 brightness of each LED strip (animated individually for the power-on sweep). */
  levels: new Array<number>(STRIP_COUNT).fill(0),
  /** 0 = warm white, 1 = full RGB colour cycling. */
  rgb: 0,
  /** Global speed of the RGB wave. */
  rgbSpeed: 0.09,
  time: 0,
};

const WARM = new THREE.Color("#FFC27A");
const scratch = new THREE.Color();

/** Writes the current colour of a strip into `target` (linear, un-premultiplied by level). */
export const stripColor = (index: number, target: THREE.Color, phase = index * 0.045) => {
  target.copy(WARM);
  if (lightState.rgb > 0.001) {
    const hue = (lightState.time * lightState.rgbSpeed + phase) % 1;
    scratch.setHSL(hue, 0.95, 0.55);
    target.lerp(scratch, lightState.rgb);
  }
  return target;
};

export const stripLevel = (index: number) => lightState.levels[index] ?? 0;

/** Order the strips switch on: floating shelf, the nook bookcase top-down, then a sweep across the library. */
export const powerOnOrder = (): number[] => {
  const order = [FLOATING_STRIP];
  for (let i = 0; i < NOOK_STRIP_COUNT; i += 1) order.push(NOOK_STRIP_START + NOOK_STRIP_COUNT - 1 - i);
  order.push(PLINTH_STRIP);
  for (let i = 1; i < PLINTH_STRIP; i += 1) order.push(i);
  order.push(CROWN_STRIP);
  return order;
};
