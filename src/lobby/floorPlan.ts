import { destinations, menuHref } from '../navigation.ts';

export interface Point {
  x: number;
  z: number;
}

export type SectionId = keyof typeof destinations;
export type SectionRoom = Exclude<SectionId, 'menu'>;
export type RoomId = 'lobby' | SectionRoom;
export function isSectionRoom(value: string): value is SectionRoom {
  return value === 'about' || value === 'links' || value === 'projects';
}

export const tileSize = 2;
export const monitor = {
  width: 7 * tileSize,
  depth: 6 * tileSize,
  centerZ: -tileSize / 2,
};

export function onGlass(point: Point) {
  return (
    Math.abs(point.x) < monitor.width / 2 &&
    Math.abs(point.z - monitor.centerZ) < monitor.depth / 2
  );
}

export interface Lift {
  id: SectionId;
  center: Point;
  href: string;
}

// The camera and the CSS stage share this aspect. Only presentation scales.
export const sceneResolution = { width: 528, height: 297 } as const;
export const sceneAspect = sceneResolution.width / sceneResolution.height;
export const elevation = Math.PI * 0.255;

export function tileCenter(value: number) {
  return Math.floor(value / tileSize + 0.5) * tileSize;
}

export function createFloorPlan(room: RoomId = 'lobby') {
  // Empty margins in isolated rooms keep the same scale as adjacent screens.
  const isolated = room !== 'lobby';
  const width = 11 * tileSize;
  const depth = width / sceneAspect / Math.sin(elevation);
  const sideX = 2 * tileSize;

  function tile(id: SectionId, x: number, z: number): Lift {
    return {
      id,
      center: { x, z },
      href:
        id === 'menu' && room !== 'lobby'
          ? menuHref(room)
          : destinations[id].href,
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
    hasSign: room === 'about' || room === 'links',
    desk,
    arrival,
    width,
    depth,
    maxX,
    maxZ,
    start: isolated ? arrival : { x: -maxX, z: maxZ },
    mute: { x: maxX - tileSize, z: maxZ },
    flag: { x: maxX, z: maxZ },
    lifts,
    activeLifts: isolated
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
