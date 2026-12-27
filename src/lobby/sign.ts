import { Group, Mesh, MeshLambertMaterial, CylinderGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tileSize } from './floorPlan';

export const readingSpot = { x: 0, z: tileSize };

export function createSign() {
  const sign = new Group();
  const stone = new MeshLambertMaterial({ color: 0x929292 });
  const iron = new MeshLambertMaterial({ color: 0x383838 });
  const trim = new MeshLambertMaterial({ color: 0xbcbcbc });
  const silver = new MeshLambertMaterial({ color: 0xeeeeee });

  function slab(
    parent: Group,
    material: MeshLambertMaterial,
    width: number,
    height: number,
    depth: number,
    y: number,
    z = 0,
    radius = 0.035,
  ) {
    const mesh = new Mesh(
      new RoundedBoxGeometry(width, height, depth, 2, radius),
      material,
    );
    mesh.position.set(0, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Stepped plinth and socket for the stone upright.
  slab(sign, stone, 1.28, 0.16, 0.85, 0.08);
  slab(sign, trim, 1.05, 0.1, 0.67, 0.21);
  slab(sign, iron, 0.65, 0.16, 0.46, 0.32);
  slab(sign, stone, 0.44, 1.1, 0.32, 0.92);
  slab(sign, iron, 0.64, 0.12, 0.46, 1.04);

  const board = new Group();
  board.position.y = 1.58;
  board.rotation.x = -0.5;
  sign.add(board);
  slab(board, stone, 1.98, 1.34, 0.26, 0, 0, 0.09);
  slab(board, trim, 1.86, 1.22, 0.08, 0, 0.13);
  slab(board, iron, 1.74, 1.1, 0.06, 0, 0.17);
  for (const x of [-0.74, 0.74]) {
    for (const y of [-0.42, 0.42]) {
      const stud = new Mesh(new CylinderGeometry(0.035, 0.06, 0.045, 8), trim);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(x, y, 0.22);
      board.add(stud);
    }
  }

  // Raised hourglass on the inset plaque.
  for (const side of [-1, 1]) {
    slab(board, silver, 0.62, 0.07, 0.06, side * 0.38, 0.23);
    for (const x of [-1, 1]) {
      const rail = slab(board, trim, 0.065, 0.42, 0.05, side * 0.17, 0.225);
      rail.position.x = x * 0.14;
      rail.rotation.z = -side * x * 0.61;
    }
  }
  slab(board, silver, 0.24, 0.065, 0.035, -0.28, 0.22);
  return sign;
}
