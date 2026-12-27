import { languages, type Language } from '../language';
import { createTileGeometry } from './engraving';
import { createLiftLabel } from './liftLabel';
import type { Surface } from './lighting';
import { Group, Mesh, type BufferGeometry } from 'three';
import type { Lift } from './floorPlan';

export function createLift(
  lift: Lift,
  rim: BufferGeometry,
  surface: Surface,
  base: Mesh,
  arrival = false,
) {
  const root = new Group();
  root.position.set(lift.center.x, 0, lift.center.z);
  const labels = arrival ? [null] : languages;
  const platforms = labels.map((language) => {
    const { geometry, material } =
      language === null
        ? { geometry: createTileGeometry(), material: surface(0x525252) }
        : createLiftLabel(lift.id, language, rim, surface);
    const platform = new Mesh(geometry, material);
    platform.receiveShadow = true;
    root.add(platform);
    return { language, platform };
  });

  root.add(base);

  function update(height: number, current: Language) {
    base.position.y = height;
    for (const { language, platform } of platforms) {
      platform.visible = language === null || current === language;
      platform.position.y = height - 0.09;
    }
  }

  return { id: lift.id, root, update };
}
