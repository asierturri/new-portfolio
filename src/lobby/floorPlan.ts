import { destinations } from '../navigation.ts';

export interface Point {
  x: number;
  z: number;
}

export type SectionId = keyof typeof destinations;
export type RoomId = 'lobby' | 'projects';

export const glassSize = 10;
export function onGlass(point: Point) {
  return Math.abs(point.x) < glassSize / 2 && Math.abs(point.z) < glassSize / 2;
}

export interface Lift {
  id: SectionId;
  center: Point;
  href: string;
}

// The camera and the CSS stage share this aspect. Only presentation scales.
export const sceneResolution = { width: 528, height: 297 } as const;
export const sceneAspect = sceneResolution.width / sceneResolution.height;
export const tileSize = 2;
export const elevation = Math.PI * 0.255;

export function tileCenter(value: number) {
  return Math.floor(value / tileSize + 0.5) * tileSize;
}

export function createFloorPlan(room: RoomId = 'lobby') {
  // Empty margins in isolated rooms keep the same scale as adjacent screens.
  const projects = room === 'projects';
  const width = 11 * tileSize;
  const depth = width / sceneAspect / Math.sin(elevation);
  const sideX = 2 * tileSize;

  function tile(id: SectionId, x: number, z: number): Lift {
    return {
      id,
      center: { x, z },
      href: destinations[id].href,
    };
  }

  const maxX = 4 * tileSize;
  const maxZ = 3 * tileSize;

  const lifts = {
    projects: tile('projects', 0, -tileSize),
    about: tile('about', -sideX, -tileSize),
    links: tile('links', sideX, -tileSize),
  };
  const arrival = { x: 0, z: maxZ };
  const desk = { x: tileSize, z: maxZ };
  return {
    room,
    desk,
    arrival,
    width,
    depth,
    maxX,
    maxZ,
    start: projects ? arrival : { x: -maxX, z: maxZ },
    mute: { x: maxX - tileSize, z: maxZ },
    flag: { x: maxX, z: maxZ },
    lifts,
    activeLifts: projects
      ? [tile('menu', -tileSize, maxZ)]
      : Object.values(lifts),
  };
}

export type FloorPlan = ReturnType<typeof createFloorPlan>;

export function tileAt(point: Point, plan: FloorPlan) {
  return plan.activeLifts.find(
    ({ center }) =>
      Math.abs(point.x - center.x) <= tileSize / 2 &&
      Math.abs(point.z - center.z) <= tileSize / 2,
  );
}
