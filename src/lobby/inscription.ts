import { Mesh, type BufferGeometry } from 'three';
import { createMask, engrave } from './engraving';
import { tileSize, type Point } from './floorPlan';
// Original 5 x 7 pixel capitals. Each row is a five-bit mask.
const glyphs: Record<string, number[]> = {
  P: [30, 17, 17, 30, 16, 16, 16],
  O: [14, 17, 17, 17, 17, 17, 14],
  R: [30, 17, 17, 30, 20, 18, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  F: [31, 16, 16, 30, 16, 16, 16],
  L: [16, 16, 16, 16, 16, 16, 31],
  I: [14, 4, 4, 4, 4, 4, 14],
  A: [14, 17, 17, 31, 17, 17, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  U: [17, 17, 17, 17, 17, 17, 14],
};
import type { Surface } from './lighting';

const lines = new Map([
  [-2, 'PORTFOLIO'],
  [0, 'ASIER'],
  [1, 'TURRILLO'],
]);

export function createInscription(rim: BufferGeometry, surface: Surface) {
  const cache = new Map<string, BufferGeometry>();

  return function inscribedTile(point: Point, value: number) {
    const column = point.x / tileSize + 4;
    const letter = lines.get(point.z / tileSize)?.[column];
    if (!letter) return;

    let geometry = cache.get(letter);
    if (!geometry) {
      const context = createMask(256);
      context.fillStyle = '#fff';
      glyphs[letter].forEach((bits, y) => {
        for (let x = 0; x < 5; x++) {
          if (bits & (16 >> x))
            context.fillRect(68 + 24 * x, 44 + 24 * y, 24, 24);
        }
      });
      geometry = engrave(rim, context.canvas, 64, 0.026);
      cache.set(letter, geometry);
    }

    const material = surface();
    material.color.setRGB(value, value, value);
    material.vertexColors = true;
    const tile = new Mesh(geometry, material);
    tile.receiveShadow = true;
    tile.position.set(point.x, -0.09, point.z);
    return tile;
  };
}
