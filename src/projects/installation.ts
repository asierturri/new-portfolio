import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';
import type { Language } from '../language';
import { glassSize, type FloorPlan } from '../lobby/floorPlan';
import { createDesk } from './consoleModel';
import { createDisplay, type DisplayState } from './display';
import { display } from './displayLayout';

export function createInstallation(plan: FloorPlan) {
  const root = new Group();
  const desk = createDesk(plan.desk);
  const screen = createDisplay();
  const bezel = new Mesh(
    new BoxGeometry(glassSize - 0.1, 0.16, glassSize - 0.1),
    new MeshBasicMaterial({ color: 0x585858 }),
  );
  bezel.position.y = -0.085;
  const glass = new Mesh(
    new PlaneGeometry(display.size, display.size),
    new MeshBasicMaterial({ map: screen.texture }),
  );
  glass.rotation.x = -Math.PI / 2;
  root.add(bezel, glass, desk.root);

  function update(language: Language, state?: DisplayState) {
    desk.lamp.color.setHex(state ? 0xffffff : 0x999999);
    screen.paint(language, state);
  }
  return { root, update, dispose: () => screen.texture.dispose() };
}
