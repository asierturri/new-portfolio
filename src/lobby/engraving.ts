import { BufferGeometry, Float32BufferAttribute, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tileSize } from './floorPlan.ts';

export const tileGap = 0.038;
export const stoneEdgeBrightness = 0.018;
const tileWidth = tileSize - tileGap;
const tileHeight = 0.18;
const bevelRadius = 0.052;

export function createTileGeometry() {
  return new RoundedBoxGeometry(
    tileWidth,
    tileHeight,
    tileWidth,
    1,
    bevelRadius,
  );
}

// Keep the rounded rim and underside. Replace only the horizontal top with
// a subdivided surface so the engraving changes the actual depth and normals.
export function createTileRim(tile: BufferGeometry) {
  const rim = tile.clone();
  const normals = rim.getAttribute('normal');
  const indices: number[] = [];
  for (let i = 0; i < normals.count; i += 3) {
    if (
      normals.getY(i) === 1 &&
      normals.getY(i + 1) === 1 &&
      normals.getY(i + 2) === 1
    )
      continue;
    indices.push(i, i + 1, i + 2);
  }
  rim.setIndex(indices);
  rim.setAttribute(
    'color',
    new Float32BufferAttribute(new Float32Array(normals.count * 3).fill(1), 3),
  );
  return rim;
}

export function createMask(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#000';
  context.fillRect(0, 0, size, size);
  return context;
}

export function engrave(
  rim: BufferGeometry,
  mask: HTMLCanvasElement,
  segments: number,
  depth: number,
) {
  const sample = createMask(segments + 1);
  sample.drawImage(mask, 0, 0, segments + 1, segments + 1);
  const pixels = sample.getImageData(0, 0, segments + 1, segments + 1).data;
  return carveTile(rim, pixels, segments, depth);
}

// Each vertex reads the red channel from one sample of the grayscale mask.
export function carveTile(
  rim: BufferGeometry,
  pixels: Uint8ClampedArray,
  segments: number,
  depth: number,
) {
  const size = tileWidth - 2 * bevelRadius;
  const top = new PlaneGeometry(size, size, segments, segments);
  top.rotateX(-Math.PI / 2);
  const positions = top.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const cut = pixels[i * 4] / 255;
    positions.setY(i, tileHeight / 2 - cut * depth);
    const shade = 1 - cut * 0.83;
    // The blue channel marks recessed edges for fine sampling in the grayscale pass.
    colors[3 * i] = shade;
    colors[3 * i + 1] = shade;
    colors[3 * i + 2] = shade * (1 - cut);
  }
  top.setAttribute('color', new Float32BufferAttribute(colors, 3));
  top.computeVertexNormals();
  const geometry = mergeGeometries([rim, top]);
  top.dispose();
  return geometry;
}
