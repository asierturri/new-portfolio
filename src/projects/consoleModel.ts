import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from 'three';
import type { Point } from '../lobby/floorPlan';

export function createDesk(point: Point) {
  const root = new Group();
  root.position.set(point.x, 0, point.z);
  const dark = new MeshStandardMaterial({ color: 0x313131 });
  const stone = new MeshStandardMaterial({ color: 0x949494 });
  const key = new MeshStandardMaterial({ color: 0xcacaca });
  const lamp = new MeshBasicMaterial({ color: 0xaaaaaa });
  const cube = new BoxGeometry();

  function block(
    material: MeshStandardMaterial | MeshBasicMaterial,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
  ) {
    const mesh = new Mesh(cube, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  // Stone console with an angled instrument panel, keys and a stick.
  for (const side of [-1, 1]) {
    block(dark, side * 0.63, 0.31, -0.46, 0.16, 0.62, 0.55);
    block(stone, side * 0.74, 0.79, -0.5, 0.1, 0.29, 0.72);
  }
  block(stone, 0, 0.62, -0.5, 1.55, 0.17, 0.77);
  block(dark, 0, 0.72, -0.46, 1.37, 0.06, 0.6);
  block(dark, 0, 0.84, -0.77, 1.42, 0.34, 0.14).rotation.x = -0.22;
  for (let i = 0; i < 5; i++) {
    block(
      i === 0 ? lamp : stone,
      -0.52 + i * 0.26,
      0.88,
      -0.68,
      0.16,
      0.09,
      0.04,
    );
    for (const z of [-0.48, -0.29])
      block(key, -0.12 + i * 0.16, 0.77, z, 0.12, 0.05, 0.12);
  }
  block(stone, -0.45, 0.85, -0.36, 0.065, 0.24, 0.065);
  block(lamp, -0.45, 0.99, -0.36, 0.15, 0.12, 0.15);

  const pedestal = new Mesh(new CylinderGeometry(0.1, 0.25, 0.35, 12), dark);
  pedestal.position.set(0, 0.18, 0.42);
  root.add(pedestal);
  block(stone, 0, 0.38, 0.42, 0.66, 0.12, 0.55);
  block(dark, 0, 0.46, 0.42, 0.59, 0.08, 0.49);
  block(key, 0, 0.66, 0.76, 0.68, 0.42, 0.12).rotation.x = 0.12;
  block(dark, 0, 0.69, 0.83, 0.44, 0.09, 0.03);
  for (const side of [-1, 1]) {
    block(stone, side * 0.33, 0.55, 0.46, 0.08, 0.18, 0.42);
  }
  return { root, lamp };
}
