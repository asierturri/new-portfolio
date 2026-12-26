import { glassSize } from '../lobby/floorPlan.ts';

// Logical pixels on the inset display, after the camera foreshortens Z.
export const display = {
  size: glassSize - 0.64,
  width: 272,
  height: 196,
  firstRow: 48,
  rowHeight: 38,
  back: 150,
};
