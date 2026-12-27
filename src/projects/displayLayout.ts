import { monitor } from '../lobby/floorPlan.ts';

// Logical pixels on the inset display, after the camera foreshortens Z.
export const display = {
  worldWidth: monitor.width - 0.64,
  worldDepth: monitor.depth - 0.64,
  centerZ: monitor.centerZ,
  curvature: 0.055,
  width: 400,
  height: 245,
  firstRow: 56,
  rowHeight: 48,
  back: 196,
  backHeight: 35,
};

// Use the same screen-to-texture transform as the CRT shader.
export function displayPoint(u: number, v: number) {
  const x = 2 * u - 1;
  const y = 2 * v - 1;
  return {
    x: ((1 + x * (1 + display.curvature * y * y)) * display.width) / 2,
    y: ((1 + y * (1 + display.curvature * x * x)) * display.height) / 2,
  };
}
