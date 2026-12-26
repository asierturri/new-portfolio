import { Group, Mesh, type BufferGeometry } from 'three';
import { createMask, engrave } from './engraving';
import { type Language } from '../language';
import type { Point } from './floorPlan';
import type { Surface } from './lighting';

function drawFlag(language: Language) {
  const ctx = createMask(256);
  ctx.translate(42, 52);
  ctx.beginPath();
  ctx.rect(0, 0, 172, 152);
  ctx.clip();
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 172, 152);

  if (language === 'es') {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 38, 172, 76);
    // A small crowned shield distinguishes Spain in monochrome.
    ctx.fillStyle = '#fff';
    ctx.fill(
      new Path2D(
        'M43 69H67V89L55 99L43 89Z M43 62L40 51L50 55L55 47L60 55L70 51L67 62Z',
      ),
    );
  } else {
    const diagonals = new Path2D('M0 0L172 152M0 152L172 0');
    const cross = new Path2D('M86 0V152M0 76H172');
    for (const [path, width] of [
      [diagonals, 29],
      [cross, 46],
    ] as const) {
      ctx.strokeStyle = '#000';
      ctx.lineWidth = width;
      ctx.stroke(path);
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = width - 18;
      ctx.stroke(path);
    }
  }
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 9;
  ctx.strokeRect(0, 0, 172, 152);
  return ctx.canvas;
}

function drawSpeaker(muted: boolean) {
  const ctx = createMask(256);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.fill(new Path2D('M42 96 H75 L125 52 V204 L75 160 H42 Z'));
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke(
    new Path2D(
      muted
        ? 'M155 100 L210 156 M210 100 L155 156'
        : 'M153 98 Q182 128 153 158 M180 70 Q238 128 180 186',
    ),
  );
  return ctx.canvas;
}

export function createFlipTile(
  control: 'language' | 'mute',
  center: Point,
  rim: BufferGeometry,
  surface: Surface,
) {
  const tile = new Group();
  tile.position.set(center.x, -0.09, center.z);
  const material = surface(0x696969);
  material.vertexColors = true;

  // Two half-thickness slabs share a pivot through the middle of the tile.
  for (const back of [false, true]) {
    const mask =
      control === 'language' ? drawFlag(back ? 'en' : 'es') : drawSpeaker(back);
    const face = new Mesh(engrave(rim, mask, 96, 0.06), material);
    face.receiveShadow = true;
    face.scale.y = 0.5;
    face.rotation.z = back ? Math.PI : 0;
    face.position.y = back ? -0.045 : 0.045;
    tile.add(face);
  }

  return tile;
}
