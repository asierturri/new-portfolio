import { createFlipTile } from './flags';
import { createTileGeometry, createTileRim } from './engraving';
import { createInscription } from './inscription';
import type { Surface } from './lighting';
import {
  BoxGeometry,
  MeshBasicMaterial,
  Float32BufferAttribute,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  MathUtils,
  Mesh,
} from 'three';
import { createInstallation } from '../projects/installation';
import {
  onGlass,
  tileAt,
  tileSize,
  type FloorPlan,
  type Point,
} from './floorPlan';
import { createLift } from './lift';
import { createTilePatterns, patternIndex } from './tilePatterns';
import { screenIds, origin } from './screens';

const baseDepth = 1.12;
const baseInset = 0.13;

// The same backing extends from just inside the beveled cap down into black.
function createTileBase() {
  const block = new BoxGeometry(
    tileSize - 0.06,
    baseDepth,
    tileSize - 0.06,
    1,
    8,
    1,
  );
  const position = block.getAttribute('position');
  const colors = [];
  for (let i = 0; i < position.count; i++) {
    const height = position.getY(i) / baseDepth + 0.5;
    const value = 0.072 * height ** 2;
    colors.push(value, value, value);
  }
  block.setAttribute('color', new Float32BufferAttribute(colors, 3));
  block.translate(0, -baseInset - baseDepth / 2, 0);
  return block;
}

export function createRoom(plan: FloorPlan, surface: Surface) {
  const root = new Group();
  const base = createTileBase();
  const baseMaterial = new MeshBasicMaterial({ vertexColors: true });
  const geometry = createTileGeometry();
  const rim = createTileRim(geometry);
  const designs = [geometry, ...createTilePatterns(rim)];
  const inscribedTile = createInscription(rim, surface);
  function createControl(id: 'language' | 'mute', point: Point) {
    const tile = createFlipTile(id, point, rim, surface);
    const backing = new Mesh(base, baseMaterial);
    backing.position.set(point.x, 0, point.z);
    root.add(tile, backing);
    return (back: boolean, progress: number) => {
      const turn = MathUtils.smoothstep(progress, 0, 1);
      tile.rotation.z = -Math.PI * (turn + (back ? 1 : 0));
      backing.visible = progress === 0;
    };
  }
  const rotateFlag = createControl('language', plan.flag);
  const rotateMute = createControl('mute', plan.mute);
  const projects = plan.room === 'projects';
  const installation = projects ? createInstallation(plan) : undefined;
  if (installation) {
    root.add(installation.root);
    // At the open south edge there is no next row to occlude the shaft.
    // Keep the full thickness of the stone visible above the black cutoff.
    const cutoff = new Mesh(
      new BoxGeometry(2 * plan.maxX + tileSize, 5, 0.01),
      new MeshBasicMaterial({ color: 0 }),
    );
    cutoff.position.set(
      0,
      -baseInset - baseDepth - 2.5,
      plan.maxZ + tileSize / 2,
    );
    root.add(cutoff);
  }
  const platforms = [...plan.activeLifts];
  if (projects)
    platforms.push({ ...plan.lifts.projects, center: plan.arrival });
  const lifts = platforms.map((lift) =>
    createLift(
      lift,
      rim,
      surface,
      new Mesh(base, baseMaterial),
      projects && lift.id === 'projects',
    ),
  );
  for (const lift of lifts) root.add(lift.root);

  // Missing neighbors and the inset display have no floor tiles.
  const columns = (2 * plan.maxX) / tileSize + 1;
  const rows = (2 * plan.maxZ) / tileSize + 1;
  const matrix = new Matrix4();
  const color = new Color();
  const floors = screenIds
    .filter((id) => !projects || id === 'center')
    .map((screen) => {
      const tiles = designs.map((design) => {
        const material = surface();
        material.vertexColors = design.hasAttribute('color');
        const batch = new InstancedMesh(design, material, columns * rows);
        batch.count = 0;
        batch.receiveShadow = true;
        return batch;
      });
      const edges = new InstancedMesh(
        base,
        baseMaterial.clone(),
        columns * rows,
      );
      edges.count = 0;
      const center = origin(screen, plan);
      for (let dz = -plan.maxZ; dz <= plan.maxZ; dz += tileSize) {
        for (let dx = -plan.maxX; dx <= plan.maxX; dx += tileSize) {
          const x = center.x + dx;
          const z = center.z + dz;
          if (tileAt({ x, z }, plan)) continue;
          if (
            projects &&
            (onGlass({ x, z }) ||
              (x === plan.arrival.x && z === plan.arrival.z))
          )
            continue;
          if (
            [plan.flag, plan.mute].some(
              (point) => point.x === x && point.z === z,
            )
          )
            continue;
          edges.setMatrixAt(edges.count++, matrix.makeTranslation(x, 0, z));
          const variation = Math.sin((x * 23.7 + z * 32.6) / tileSize) * 0.012;
          const value = 0.078 + variation;
          const engraved =
            !projects && screen === 'center' && inscribedTile({ x, z }, value);
          if (engraved) {
            root.add(engraved);
            continue;
          }
          const desk = projects && x === plan.desk.x && z === plan.desk.z;
          const batch =
            tiles[desk ? 0 : patternIndex(x / tileSize, z / tileSize)];
          batch.setColorAt(batch.count, color.setScalar(desk ? 0.32 : value));
          batch.setMatrixAt(batch.count++, matrix.makeTranslation(x, -0.09, z));
        }
      }
      root.add(...tiles, edges);
      return { center, tiles, edges };
    });

  rim.dispose();

  function update(camera: Point) {
    // Keep every tile in place. Dim perpendicular branches continuously so
    // their corners meet the void smoothly in both directions of travel.
    for (const { center, tiles, edges } of floors) {
      if (!center.x && !center.z) continue;
      const offset = center.x ? Math.abs(camera.z) : Math.abs(camera.x);
      const span = 2 * (center.x ? plan.maxZ : plan.maxX) + tileSize;
      const light = (1 - MathUtils.smoothstep(offset / span, 0, 1)) ** 2;
      for (const batch of tiles) batch.material.color.setScalar(light);
      edges.material.color.setScalar(light);
    }
  }

  return { root, installation, lifts, update, rotateFlag, rotateMute };
}
