import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
} from 'three';
import { tileGap } from '../lobby/engraving';
import type { Language } from '../language';
import { monitor, type FloorPlan } from '../lobby/floorPlan';
import { createDesk } from './consoleModel';
import { createDisplay, type DisplayState } from './display';

export function createInstallation(plan: FloorPlan) {
  const root = new Group();
  const desk = createDesk(plan.desk);
  const screen = createDisplay();
  const width = monitor.width - tileGap;
  const depth = monitor.depth - tileGap;
  const bezel = new Mesh(
    new BoxGeometry(width, 0.16, depth),
    new MeshBasicMaterial({ color: 0x212121 }),
  );
  bezel.position.set(0, -0.085, monitor.centerZ);
  // Mark the frame and glass together for analytic edge coverage in the
  // final, higher-resolution pass. Geometry in front still occludes them.
  const face = new MeshBasicMaterial({ color: 0x00ff00, toneMapped: false });
  const glass = new Mesh(new PlaneGeometry(width, depth), face);
  glass.position.z = monitor.centerZ;
  glass.rotation.x = -Math.PI / 2;
  root.add(bezel, glass, desk.root);

  const controlsLight = new PointLight(0xffffff, 8, 3.8);
  controlsLight.position.set((plan.mute.x + plan.flag.x) / 2, 1.8, plan.flag.z);
  root.add(controlsLight);

  // Sample the broad glow above the glass so it also reaches the coplanar floor.
  const offsetX = monitor.width / 3;
  const offsetZ = monitor.depth / 3;
  const lights: PointLight[] = [];
  for (const x of [-offsetX, offsetX]) {
    for (const z of [-offsetZ, offsetZ]) {
      const light = new PointLight(0xffffff, 0, monitor.depth);
      light.position.set(x, 2.6, monitor.centerZ + z);
      lights.push(light);
      root.add(light);
    }
  }

  function update(language: Language, state?: DisplayState) {
    const power = state?.power ?? 0;
    const glow = power * power;
    for (const light of lights) light.intensity = 44 * glow;
    face.color.r = 0.03 + 0.105 * glow;
    desk.lamp.color.setHex(state ? 0xffffff : 0x999999);
    screen.paint(language, state);
  }
  function setDeskHeight(height: number) {
    desk.root.position.y = height;
  }

  function dispose() {
    screen.texture.dispose();
  }
  return { root, update, setDeskHeight, texture: screen.texture, dispose };
}
