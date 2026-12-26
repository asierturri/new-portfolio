import {
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Shape,
  ShapeGeometry,
  MathUtils,
} from 'three';
import type { Point } from './floorPlan';

const durationMs = 416;

export function createMarker() {
  const root = new Group();
  root.rotation.x = -Math.PI / 2;
  root.visible = false;

  // A swept arrowhead pointing down its local Y axis, repeated around the click.
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(-0.08, 0.2, -0.27, 0.34);
  shape.quadraticCurveTo(-0.09, 0.31, 0, 0.18);
  shape.quadraticCurveTo(0.09, 0.31, 0.27, 0.34);
  shape.quadraticCurveTo(0.08, 0.2, 0, 0);
  const geometry = new ShapeGeometry(shape);
  const material = new MeshBasicMaterial({
    color: 0xffffff,
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const arrows = Array.from({ length: 4 }, (_, index) => {
    const arrow = new Mesh(geometry, material);
    arrow.rotation.z = (Math.PI / 2) * index;
    root.add(arrow);
    return arrow;
  });

  let started = 0;
  function show(point: Point) {
    started = performance.now();
    root.position.set(point.x, 0.035, point.z);
    root.visible = true;
  }

  function update() {
    if (!root.visible) return;
    const t = Math.min(1, (performance.now() - started) / durationMs);
    const radius = 0.08 + 0.62 * (1 - t) ** 2;
    material.opacity = 1 - MathUtils.smoothstep(t, 0.55, 1);
    for (const arrow of arrows) {
      const angle = arrow.rotation.z;
      arrow.position.set(
        -Math.sin(angle) * radius,
        Math.cos(angle) * radius,
        0,
      );
    }
    root.visible = t < 1;
  }

  return { root, show, update };
}
