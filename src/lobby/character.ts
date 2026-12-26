import { legPose, legSegment } from './gait';
import type { Surface } from './lighting';
import { CapsuleGeometry, Group, Mesh, SphereGeometry } from 'three';
import type { Motion } from './motion';

export function createCharacter(surface: Surface) {
  const root = new Group();
  root.scale.setScalar(0.68);
  const body = new Group();
  root.add(body);

  const porcelain = surface(0xfafafa);
  const sphere = new SphereGeometry(1, 24, 16);

  function part(
    parent: Group,
    geometry: SphereGeometry | CapsuleGeometry,
    y: number,
  ) {
    const mesh = new Mesh(geometry, porcelain);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }

  const chest = new Group();
  chest.position.y = 0.76;
  body.add(chest);
  const torso = part(chest, sphere, 0.21);
  torso.scale.set(0.315, 0.5, 0.235);
  const head = part(chest, sphere, 0.93);
  head.scale.set(0.26, 0.3, 0.26);
  head.position.z = 0.045;

  const limbs = [-1, 1].map((side) => {
    const arm = new Group();
    const leg = new Group();
    const elbow = new Group();
    const knee = new Group();
    arm.position.set(side * 0.315, 0.47, 0);
    leg.position.set(side * 0.16, 0.68, 0);
    chest.add(arm);
    body.add(leg);
    elbow.position.y = -0.31;
    knee.position.y = -legSegment;
    arm.add(elbow);
    leg.add(knee);
    part(arm, new CapsuleGeometry(0.113, 0.31, 8, 12), -0.155);
    part(elbow, new CapsuleGeometry(0.108, 0.28, 8, 12), -0.14);
    for (const segment of [leg, knee]) {
      part(
        segment,
        new CapsuleGeometry(0.13, legSegment, 8, 12),
        -legSegment / 2,
      );
    }
    const ankle = new Group();
    ankle.position.y = -legSegment;
    knee.add(ankle);
    const foot = part(ankle, sphere, 0);
    foot.scale.set(0.14, 0.11, 0.205);
    foot.position.z = 0.055;
    return { arm, elbow, leg, knee, ankle, side };
  });

  let weight = 0;
  let seated = 0;
  let previousTime = 0;

  function pose(motion: Motion, time: number) {
    const { position, heading, height, stride, action } = motion;
    const walking = action.kind === 'walking' || action.kind === 'crossing';
    const delta = Math.min(0.06, Math.max(0, time - previousTime));
    previousTime = time;
    weight =
      time === 0
        ? 0
        : Math.max(0, Math.min(1, weight + (walking ? 10 : -9) * delta));

    const target = motion.seated ? 1 : 0;
    seated =
      time === 0
        ? target
        : seated + (target - seated) * Math.min(1, delta * 14);
    const idle = action.kind === 'idle' ? 1 - weight : 0;
    const breath = Math.sin(time * 1.85) * idle;
    const sway = Math.sin(time * 1.13) * idle;
    const step = Math.sin(stride) * weight;
    const bob =
      0.06 * (1 - weight) + (0.044 - 0.126 * Math.sin(stride) ** 2) * weight;
    root.position.set(position.x, height, position.z);
    root.position.z += 0.4 * seated;
    root.position.y += seated * (0.13 + 0.32 * (1 - seated));
    root.rotation.y =
      heading +
      seated *
        Math.atan2(Math.sin(Math.PI - heading), Math.cos(Math.PI - heading));
    body.position.set(0.035 * sway - 0.035 * Math.cos(stride) * weight, bob, 0);
    chest.position.y = 0.76 + 0.025 * breath;
    chest.rotation.set(0.13 * weight, -0.15 * step, -0.04 * sway);
    head.position.y = 0.93 + 0.015 * breath;
    head.position.z = 0.045 + 0.017 * sway;

    for (const { arm, elbow, leg, knee, ankle, side } of limbs) {
      arm.rotation.x = side * step * 0.59 + 0.15 + 0.04 * breath;
      arm.rotation.z = side * (0.17 + 0.035 * breath);
      elbow.rotation.x = -0.25 - weight * 0.32 + side * step * 0.17;
      leg.position.x = side * 0.16 - body.position.x;
      const angles = legPose(
        stride + (side < 0 ? Math.PI : 0),
        weight,
        0.68 + bob,
      );
      // Bend at the hip and knee with hands reaching for the desk.
      arm.rotation.x -= seated * 0.77;
      elbow.rotation.x -= seated * 0.55;
      leg.rotation.x = angles.thigh * (1 - seated) - seated * 1.48;
      knee.rotation.x = angles.knee * (1 - seated) + seated * 1.48;
      ankle.rotation.x = angles.ankle * (1 - seated);
    }
  }

  return { root, pose };
}
