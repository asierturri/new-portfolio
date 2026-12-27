import type { DisplayState } from '../projects/display';
import { currentLanguage } from '../language';
import { createSurfaceLighting } from './lighting';
import {
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  OrthographicCamera,
  PCFShadowMap,
  Plane,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { createCharacter } from './character';
import { createNotice } from './notice';
import { createCursor } from './cursor';
import { createDither } from './dither';
import {
  sceneAspect,
  elevation,
  type FloorPlan,
  type Point,
} from './floorPlan';
import type { Motion } from './motion';
import { createRoom } from './room';

function disposeMeshes(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    if (object instanceof InstancedMesh) object.dispose();
    object.geometry.dispose();
    object.material.dispose();
  });
  root.removeFromParent();
}

function addLights(scene: Scene, intensity: number) {
  const key = new DirectionalLight(0xffffff, 3.45 * intensity);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 0.1,
    far: 48,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.00015;
  const fill = new DirectionalLight(0xffffff, 0.95 * intensity);
  fill.position.set(3, 1, 4);
  scene.add(
    key,
    key.target,
    fill,
    new HemisphereLight(0xffffff, 0xaaaaaa, 0.24 * intensity),
  );
  return key;
}

export function createView(
  canvas: HTMLCanvasElement,
  plan: FloorPlan,
  dialog: HTMLDialogElement | null,
) {
  const renderer = new WebGLRenderer({ canvas });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const key = addLights(scene, plan.room === 'projects' ? 0.34 : 1);
  const right = plan.width / 2;
  const top = right / sceneAspect;
  const camera = new OrthographicCamera(-right, right, top, -top, 0.1, 100);
  camera.rotation.x = -elevation;

  const lighting = createSurfaceLighting(
    plan.room === 'lobby' ? plan.start : undefined,
  );
  const character = createCharacter(lighting.surface);
  const notice = dialog ? createNotice(plan.width, dialog) : undefined;
  if (notice) scene.add(notice.root);
  const cursor = createCursor();
  scene.add(character.root, cursor.root);

  const room = createRoom(plan, lighting.surface);
  const dither = createDither(renderer, room.installation?.texture);
  scene.add(room.root);

  const raycaster = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  function pick(event: MouseEvent): Point | null {
    const rect = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(floor, new Vector3());
  }

  function draw(
    motion: Motion,
    time: number,
    muted: boolean,
    highlight?: Point,
    display?: DisplayState,
    pointer?: MouseEvent,
  ) {
    const { x, z } = motion.cameraCenter;
    camera.position.set(
      x,
      32 * Math.sin(elevation) + (time ? motion.shake : 0),
      z + 32 * Math.cos(elevation),
    );
    key.position.set(x - 9, 14, z - 6);
    key.target.position.set(x, 0, z);
    camera.updateMatrixWorld();
    notice?.update();
    cursor.update(pointer ? pick(pointer) : undefined);
    const pressing = room.presses.update();
    character.pose(motion, time);
    character.root.position.y += room.presses.heightAt(motion.position);
    const { action } = motion;
    const language = currentLanguage();
    const control = action.kind === 'switching' ? action.control : undefined;
    const flagTurn = control === 'language' ? motion.switchProgress : 0;
    const muteTurn = control === 'mute' ? motion.switchProgress : 0;
    // Language changes halfway through the flip. Muting takes effect immediately.
    room.rotateFlag((language === 'en') !== flagTurn >= 0.5, flagTurn);
    room.rotateMute(control === 'mute' ? !muted : muted, muteTurn);
    room.update(motion.cameraCenter);
    room.installation?.update(language, display);
    for (const lift of room.lifts) {
      const active = 'section' in action && action.section === lift.id;
      lift.update(
        active ? motion.height : motion.platformHeight(lift.id),
        language,
      );
    }
    dither.render(
      scene,
      camera,
      plan,
      motion.cameraCenter,
      time,
      highlight,
      display?.power,
    );
    return pressing;
  }

  function dispose() {
    notice?.dispose();
    room.installation?.dispose();
    disposeMeshes(scene);
    key.shadow.dispose();
    dither.dispose();
    // The next room reuses this canvas, including WebGL texture upload state.
    renderer.resetState();
    renderer.dispose();
  }

  return {
    draw,
    pick,
    press: room.presses.press,
    dispose,
  };
}
