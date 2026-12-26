import assert from 'node:assert/strict';
import test from 'node:test';
import {
  carveTile,
  createTileGeometry,
  createTileRim,
} from '../src/lobby/engraving.ts';

test('a cut lowers the surface without leaving a flat face over the engraving', () => {
  const plain = createTileGeometry();
  const rim = createTileRim(plain);
  const normals = rim.getAttribute('normal');
  const indices = rim.getIndex().array;
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3);
    assert.ok(face.some((vertex) => normals.getY(vertex) < 1));
  }

  // A 3 × 3 mask with a single white sample at its center.
  const pixels = new Uint8ClampedArray(9 * 4);
  pixels[4 * 4] = 255;
  const tile = carveTile(rim, pixels, 2, 0.048);
  const positions = tile.getAttribute('position');
  const first = rim.getAttribute('position').count;
  const depth = positions.getY(first) - positions.getY(first + 4);
  assert.ok(Math.abs(depth - 0.048) < 1e-6);
  plain.computeBoundingBox();
  tile.computeBoundingBox();
  assert.ok(tile.boundingBox.equals(plain.boundingBox));
});
