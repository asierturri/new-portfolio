import {
  tileCenter,
  tileSize,
  type FloorPlan,
  type Point,
} from './floorPlan.ts';

export const directions = {
  north: { x: 0, z: -1, label: 'Norte' },
  east: { x: 1, z: 0, label: 'Este' },
  south: { x: 0, z: 1, label: 'Sur' },
  west: { x: -1, z: 0, label: 'Oeste' },
};

export type Direction = keyof typeof directions;
export type Screen = 'center' | Direction;
export const directionIds = Object.keys(directions) as Direction[];

export const screenIds: Screen[] = ['center', ...directionIds];

export function neighbor(screen: Screen, direction: Direction): Screen | null {
  if (screen === 'center') return direction;
  const current = directions[screen];
  const step = directions[direction];
  return current.x + step.x === 0 && current.z + step.z === 0 ? 'center' : null;
}

export function origin(screen: Screen, plan: FloorPlan): Point {
  if (screen === 'center') return { x: 0, z: 0 };
  return {
    x: directions[screen].x * (2 * plan.maxX + tileSize),
    z: directions[screen].z * (2 * plan.maxZ + tileSize),
  };
}

export function containsTile(point: Point, screen: Screen, plan: FloorPlan) {
  const center = origin(screen, plan);
  return (
    Math.abs(tileCenter(point.x) - center.x) <= plan.maxX &&
    Math.abs(tileCenter(point.z) - center.z) <= plan.maxZ
  );
}

export function edgeAt(point: Point, screen: Screen, plan: FloorPlan) {
  return directionIds.find((direction) => {
    const next = neighbor(screen, direction);
    return next && containsTile(point, next, plan);
  });
}

export function walkablePoint(
  point: Point,
  screen: Screen,
  plan: FloorPlan,
): Point {
  const center = origin(screen, plan);
  return {
    x: Math.max(
      center.x - plan.maxX,
      Math.min(tileCenter(point.x), center.x + plan.maxX),
    ),
    z: Math.max(
      center.z - plan.maxZ,
      Math.min(tileCenter(point.z), center.z + plan.maxZ),
    ),
  };
}

export function exitPath(
  point: Point,
  screen: Screen,
  direction: Direction,
  plan: FloorPlan,
) {
  const center = origin(screen, plan);
  const step = directions[direction];
  const edge = walkablePoint(point, screen, plan);
  if (step.x) edge.x = center.x + step.x * plan.maxX;
  if (step.z) edge.z = center.z + step.z * plan.maxZ;
  // A wide viewport can expose more than one row of the next screen.
  const next = neighbor(screen, direction);
  const entry = next ? walkablePoint(point, next, plan) : edge;
  return { edge, entry };
}
