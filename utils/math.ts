import * as THREE from "three";

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, lambda: number, delta: number) =>
  THREE.MathUtils.damp(current, target, lambda, Math.min(delta, 0.1));

export const dampVector = (current: THREE.Vector3, target: THREE.Vector3, lambda: number, delta: number) => {
  current.x = damp(current.x, target.x, lambda, delta);
  current.y = damp(current.y, target.y, lambda, delta);
  current.z = damp(current.z, target.z, lambda, delta);
  return current;
};

/** Damps an angle along the shortest path. */
export const dampAngle = (current: number, target: number, lambda: number, delta: number) => {
  let difference = (target - current) % (Math.PI * 2);
  if (difference > Math.PI) difference -= Math.PI * 2;
  if (difference < -Math.PI) difference += Math.PI * 2;
  return damp(current, current + difference, lambda, delta);
};

export const clamp = THREE.MathUtils.clamp;

export const seeded = (seed: number) => {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};
