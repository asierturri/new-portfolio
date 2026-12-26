import type { BufferGeometry } from 'three';
import { createMask, engrave } from './engraving';

// Draw on a 32-unit grid with a clear margin around the bevel.
type Pattern = (context: CanvasRenderingContext2D) => void;

function repeatAroundCenter(
  context: CanvasRenderingContext2D,
  count: number,
  draw: Pattern,
) {
  context.save();
  for (let i = 0; i < count; i++) {
    draw(context);
    context.rotate((2 * Math.PI) / count);
  }
  context.restore();
}

function mirrorSides(context: CanvasRenderingContext2D, draw: Pattern) {
  context.save();
  draw(context);
  context.restore();

  context.save();
  context.scale(-1, 1);
  draw(context);
  context.restore();
}

const greekKey: Pattern = (context) => {
  const corner = new Path2D('M0 -13 H13 V-3 H4 V-9 H9 V-6');
  repeatAroundCenter(context, 2, () => {
    mirrorSides(context, () => context.stroke(corner));
  });
};

const steppedCorners: Pattern = (context) => {
  const corner = new Path2D('M3 -12 H8 V-8 H12 V-3 M11 -12 H12 V-11');
  repeatAroundCenter(context, 4, () => context.stroke(corner));
};

const diamond: Pattern = (context) => {
  const corner = new Path2D('M5 -12 H12 V-5 Z');
  repeatAroundCenter(context, 4, () => context.stroke(corner));
  context.stroke(new Path2D('M0 -10 L10 0 L0 10 L-10 0 Z'));
};

const mosaic: Pattern = (context) => {
  const lobe = new Path2D('M-6 -6 A6 6 0 0 1 6 -6');
  const tessera = new Path2D('M9 11 L11 9 L13 11 L11 13 Z');
  repeatAroundCenter(context, 4, () => {
    context.stroke(lobe);
    context.fill(tessera);
  });
  context.stroke(new Path2D('M0 -5 L5 0 L0 5 L-5 0 Z'));
};

const octagon: Pattern = (context) => {
  context.stroke(new Path2D('M-5 -11 H5 L11 -5 V5 L5 11 H-5 L-11 5 V-5 Z'));
  const diagonal = new Path2D('M8 -13 L13 -8');
  repeatAroundCenter(context, 4, () => context.stroke(diagonal));
};

const patterns = [greekKey, steppedCorners, diamond, mosaic, octagon];

export function createTilePatterns(rim: BufferGeometry) {
  return patterns.map((draw) => {
    const context = createMask(128);
    context.scale(4, 4);
    context.translate(16, 16);
    context.fillStyle = context.strokeStyle = '#666';
    context.lineWidth = 1.25;
    draw(context);
    return engrave(rim, context.canvas, 48, 0.012);
  });
}

// This seed leaves the gaps between the three lifts plain.
const layoutSeed = 116;

// Keep half the floor plain and the layout stable across visits.
export function patternIndex(column: number, row: number) {
  const hash =
    Math.sin(column * 12.9898 + row * 78.233 + layoutSeed) * 43758.5453;
  const slot = Math.floor((hash - Math.floor(hash)) * patterns.length * 2);
  return slot < patterns.length ? slot + 1 : 0;
}
