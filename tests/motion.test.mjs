import { createTilePresses, flipPose } from '../src/lobby/tileMotion.ts';
import { tileFrequency, tileMidi } from '../src/lobby/tileSound.ts';
import { footfalls } from '../src/lobby/stoneSound.ts';
import { legPose, legSegment } from '../src/lobby/gait.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFloorPlan,
  tileAt,
  tileSize,
  sceneResolution,
  sceneAspect,
  elevation,
} from '../src/lobby/floorPlan.ts';
import { Motion } from '../src/lobby/motion.ts';
import {
  directionIds,
  edgeAt,
  neighbor,
  origin,
  screenIds,
} from '../src/lobby/screens.ts';

const plan = createFloorPlan();

test('both rooms keep the same framing and reveal the room before landing', () => {
  for (const id of ['projects', 'lobby']) {
    const room = createFloorPlan(id);
    assert.equal(room.width, plan.width);
    assert.equal(room.depth, plan.depth);
    const motion = new Motion(room);
    motion.startArrival();
    assert.equal(motion.roomOpacity, 0);
    assert.equal(motion.locked, true);
    const height = motion.height;
    const clearance =
      (room.depth / 2 + motion.position.z + tileSize / 2) * Math.tan(elevation);
    assert.ok(height > clearance + 1.25);
    motion.update(0.2);
    assert.ok(motion.roomOpacity > 0 && motion.roomOpacity < 1);
    assert.equal(motion.height, height);
    motion.update(0.55);
    assert.equal(motion.roomOpacity, 1);
    assert.ok(motion.height < height && motion.height > 0);
    advanceUntil(motion, 'settling');
    assert.equal(motion.height, 0);
    assert.ok(motion.shake > 0);
    motion.update(0.05);
    assert.ok(motion.shake < 0);
    advanceUntil(motion, 'idle');
    assert.equal(motion.height, 0);
    assert.deepEqual(
      motion.position,
      id === 'projects' ? room.arrival : plan.lifts.projects.center,
    );
    motion.walk(id === 'projects' ? 'menu' : 'projects');
    advanceUntil(motion, 'descending');
    motion.update(0.84);
    assert.ok(motion.height < -3);
    assert.equal(motion.roomOpacity, 1);
    advanceUntil(motion, 'finished');
    assert.equal(motion.roomOpacity, 0);
  }
});

function advanceUntil(motion, phase) {
  for (let frame = 0; frame < 240; frame++) {
    if (motion.action.kind === phase) return;
    motion.update(1 / 60);
  }
  assert.fail(`Expected ${phase}, still in ${motion.action.kind}`);
}

test('controls rise before turning and settle after the half turn', () => {
  const thickness = 1.25;
  assert.deepEqual(flipPose(0, thickness), { height: 0, turn: 0 });
  assert.equal(flipPose(0.2, thickness).turn, 0);
  assert.ok(flipPose(0.5, thickness).height > thickness);
  assert.equal(flipPose(0.5, thickness).turn, 0.5);
  assert.equal(flipPose(0.8, thickness).turn, 1);
  assert.deepEqual(flipPose(1, thickness), { height: 0, turn: 1 });
});

test('overlapping presses return each tile to rest independently', () => {
  const presses = createTilePresses();
  const a = { x: 0, z: 0 };
  const b = { x: 2, z: 0 };
  presses.press(a, 0);
  presses.update(80);
  const height = presses.heightAt(a);
  assert.ok(height < 0);
  presses.press(a, 80);
  presses.update(80);
  presses.press(b, 160);
  assert.equal(presses.heightAt(a), height);
  presses.update(175);
  const bottom = presses.heightAt(a);
  assert.ok(bottom < -0.3);
  presses.update(220);
  assert.equal(presses.heightAt(a), bottom);
  assert.equal(presses.update(405), true);
  assert.equal(presses.heightAt(a), 0);
  assert.ok(presses.heightAt(b) < 0);
  assert.equal(presses.update(485), false);
  assert.equal(presses.heightAt(b), 0);
});

test('notice rooms have a single return lift and no adjacent screens', () => {
  for (const id of ['about', 'links']) {
    const room = createFloorPlan(id);
    const motion = new Motion(room);
    assert.deepEqual(
      room.activeLifts.map((lift) => lift.id),
      ['menu'],
    );
    assert.deepEqual(motion.targetFor('menu'), { x: -2, z: 6 });
    assert.equal(motion.floorDestination({ x: 10, z: 0 }), undefined);
    assert.equal(
      motion.targetFor({ exit: 'north', point: room.start }),
      undefined,
    );
    motion.startArrival();
    assert.equal(motion.action.section, id);
    advanceUntil(motion, 'idle');
    motion.walk({ x: 0, z: 2 });
    advanceUntil(motion, 'idle');
    assert.deepEqual(motion.position, { x: 0, z: 2 });
    motion.walk('menu');
    advanceUntil(motion, 'finished');
    const lobby = new Motion(plan);
    lobby.startArrival(id);
    assert.deepEqual(lobby.position, plan.lifts[id].center);
  }
});

test('the projects display can be crossed but cannot be a destination', () => {
  const room = createFloorPlan('projects');
  const motion = new Motion(room);
  assert.deepEqual(motion.position, { x: 0, z: 6 });
  for (let x = -6; x <= 6; x += tileSize) {
    for (let z = -6; z <= 4; z += tileSize) {
      assert.equal(motion.floorDestination({ x, z }), undefined);
      assert.equal(motion.walk({ x, z }), undefined);
    }
  }
  assert.equal(motion.floorDestination({ x: 10, z: 0 }), undefined);
  assert.equal(motion.walk({ exit: 'north', point: room.start }), undefined);
  motion.walk({ x: 8, z: -6 });
  motion.update(0.75);
  assert.equal(motion.onGlass, true);
  advanceUntil(motion, 'idle');
  assert.deepEqual(motion.position, { x: 8, z: -6 });
  assert.equal(motion.onGlass, false);
});

test('the console stays on for settings and powers off for the return lift', () => {
  const room = createFloorPlan('projects');
  const motion = new Motion(room);
  assert.equal(motion.targetFor('projects'), undefined);
  assert.equal(motion.floorDestination(room.arrival), room.arrival);
  motion.walk(room.desk);
  assert.equal(motion.seated, false);
  advanceUntil(motion, 'idle');
  assert.equal(motion.seated, true);
  for (const control of ['language', 'mute']) {
    motion.startSwitch(control);
    motion.update(0.5);
    assert.equal(motion.seated, true);
    assert.equal(motion.height, 0);
    advanceUntil(motion, 'idle');
  }
  assert.equal(motion.floorDestination({ x: -2, z: 6 }), 'menu');
  motion.walk('menu');
  assert.equal(motion.seated, false);
  advanceUntil(motion, 'finished');
  assert.equal(motion.action.section, 'menu');
  assert.ok(motion.height < -3);
});

test('a floor click cancels the pending entry during a walk', () => {
  const motion = new Motion(plan);
  motion.walk('projects');
  motion.update(0.1);
  const target = { x: -3.4, z: 1.2 };
  motion.walk(target);
  advanceUntil(motion, 'idle');
  assert.deepEqual(motion.position, { x: -4, z: 2 });
  assert.equal(motion.height, 0);
});

test('the fixed desktop frame contains the grid and a strip of each neighbor', () => {
  assert.deepEqual(sceneResolution, { width: 528, height: 297 });
  assert.equal(sceneAspect, 16 / 9);
  assert.equal((sceneResolution.width * tileSize) / plan.width, 48);
  assert.equal(plan.depth, plan.width / sceneAspect / Math.sin(elevation));
  assert.equal((2 * plan.maxX) / tileSize + 1, 9);
  assert.equal((2 * plan.maxZ) / tileSize + 1, 7);
  for (const [extent, limit] of [
    [plan.width, plan.maxX],
    [plan.depth, plan.maxZ],
  ]) {
    const strip = extent / 2 - limit - tileSize / 2;
    assert.ok(strip > 0 && strip <= tileSize);
  }
  assert.deepEqual(plan.start, { x: -plan.maxX, z: plan.maxZ });
  assert.equal(tileAt(plan.start, plan), undefined);
});

function assertOnLine(start, point, end) {
  const cross =
    (point.x - start.x) * (end.z - start.z) -
    (point.z - start.z) * (end.x - start.x);
  assert.ok(Math.abs(cross) < 1e-8);
}

test('the preview and the straight walk share a snapped tile center', () => {
  const motion = new Motion(plan);
  const click = { x: 4.7, z: -2.3 };
  const target = motion.targetFor(click);
  assert.deepEqual(target, { x: 4, z: -2 });
  assert.deepEqual(motion.walk(click), target);
  motion.update(0.08);
  for (
    let frame = 0;
    frame < 240 && motion.action.kind === 'walking';
    frame++
  ) {
    motion.update(1 / 60);
    assertOnLine(plan.start, motion.position, target);
  }
  assert.deepEqual(motion.position, target);
  assert.equal(motion.action.kind, 'idle');
});

test('retargeting turns immediately from the current position', () => {
  const motion = new Motion(plan);
  motion.walk({ x: 4, z: 2 });
  motion.update(0.1);
  const from = { ...motion.position };
  const target = { x: 2, z: -2 };
  motion.walk(target);
  assert.deepEqual(motion.position, from);
  motion.update(1 / 60);
  assertOnLine(from, motion.position, target);
  advanceUntil(motion, 'idle');
  assert.deepEqual(motion.position, target);
});

test('hover and click resolve the same lift, plain tile or screen exit', () => {
  const motion = new Motion(plan);
  const lift = plan.lifts.about;
  const exit = { x: plan.width * 0.48, z: 1.8 };
  for (const [point, target] of [
    [lift.center, lift.center],
    [
      { x: 1.2, z: 2.3 },
      { x: 2, z: 2 },
    ],
    [exit, { x: plan.maxX + tileSize, z: 2 }],
  ]) {
    const destination = motion.floorDestination(point);
    assert.deepEqual(motion.targetFor(destination), target);
    assert.deepEqual(motion.walk(destination), target);
  }
  assert.equal(motion.floorDestination(lift.center), 'about');
  assert.equal(motion.floorDestination(exit).exit, 'east');
});

test('reduced motion snaps to the same tile center', () => {
  const motion = new Motion(plan);
  motion.moveInstantly({ x: 3.7, z: -1.6 });
  assert.deepEqual(motion.position, { x: 4, z: -2 });
});

test('descent locks the selected lift and stays centered while the platform moves', () => {
  const motion = new Motion(plan);
  motion.walk('projects');
  motion.update(0.1);
  advanceUntil(motion, 'descending');
  assert.deepEqual(motion.position, plan.lifts.projects.center);
  assert.equal(motion.height, 0);
  motion.walk('links');
  motion.update(0.18);
  assert.ok(motion.height > 0);
  motion.update(0.32);
  assert.equal(motion.action.kind, 'descending');
  assert.equal(motion.action.section, 'projects');
  assert.ok(motion.height < 0);
  const halfway = motion.height;
  assert.deepEqual(motion.position, plan.lifts.projects.center);
  advanceUntil(motion, 'finished');
  assert.ok(motion.height < halfway);
  assert.deepEqual(motion.position, plan.lifts.projects.center);
  motion.walk('about');
  assert.equal(motion.action.kind, 'finished');
});

test('the character stays inside the floor when a target is out of bounds', () => {
  const motion = new Motion(plan);
  motion.walk({ x: 30, z: -30 });
  advanceUntil(motion, 'idle');
  assert.ok(motion.position.x > 0 && motion.position.x < plan.width / 2);
  assert.ok(motion.position.z < 0 && -motion.position.z < plan.depth / 2);
});

test('all three floor tiles keep their own destination during descent', () => {
  for (const lift of Object.values(plan.lifts)) {
    const motion = new Motion(plan);
    assert.equal(tileAt(lift.center, plan), lift);
    motion.walk(lift.id);
    advanceUntil(motion, 'finished');
    assert.equal(motion.action.section, lift.id);
    assert.deepEqual(motion.position, lift.center);
  }
});

test('each outer screen has just one exit, leading to the center', () => {
  for (const exit of directionIds) {
    const motion = new Motion(plan);
    const point = origin(exit, plan);
    const click = {
      x: Math.sign(point.x) * (plan.maxX + tileSize),
      z: Math.sign(point.z) * (plan.maxZ + tileSize),
    };
    assert.equal(edgeAt(point, 'center', plan), exit);
    motion.walk({ exit, point: click });
    advanceUntil(motion, 'crossing');
    const { edge, entry } = motion.action;
    assert.equal(
      Math.abs(entry.x - edge.x) + Math.abs(entry.z - edge.z),
      tileSize,
    );
    assert.equal(
      Math.abs(entry.x % tileSize) + Math.abs(entry.z % tileSize),
      0,
    );
    advanceUntil(motion, 'idle');
    assert.equal(motion.screen, exit);
    assert.deepEqual(motion.cameraCenter, point);
    assert.equal(tileAt(motion.position, plan), undefined);
    const returns = directionIds.filter((id) => neighbor(exit, id));
    assert.equal(returns.length, 1);
    motion.walk({ exit: returns[0], point });
    advanceUntil(motion, 'idle');
    assert.equal(motion.screen, 'center');
  }
});

test('a pending crossing can be cancelled and a reduced-motion crossing is instant', () => {
  const motion = new Motion(plan);
  const point = motion.cameraCenter;
  motion.walk({ exit: 'north', point });
  motion.update(0.1);
  motion.walk(point);
  advanceUntil(motion, 'idle');
  assert.equal(motion.screen, 'center');
  motion.moveInstantly({ exit: 'south', point });
  assert.equal(motion.screen, 'south');
  assert.equal(motion.action.kind, 'idle');
  assert.deepEqual(motion.cameraCenter, origin('south', plan));
  motion.walk({ exit: 'east', point });
  assert.equal(motion.action.kind, 'idle');
});

test('only tiles belonging to a neighboring screen allow a crossing', () => {
  const motion = new Motion(plan);
  const x = plan.width / 2 - 0.1;
  const z = plan.depth / 2 - 0.1;
  assert.equal(motion.floorDestination({ x, z }), undefined);
  for (const point of [
    { x, z: 0 },
    { x: -x, z: 0 },
    { x: 0, z },
    { x: 0, z: -z },
  ]) {
    const destination = motion.floorDestination(point);
    assert.ok('exit' in destination);
    const target = motion.targetFor(destination);
    assert.ok(Math.abs(target.x - point.x) <= tileSize / 2);
    assert.ok(Math.abs(target.z - point.z) <= tileSize / 2);
    motion.walk(destination);
    advanceUntil(motion, 'idle');
    assert.deepEqual(motion.position, target);
    assert.equal(motion.screen, destination.exit);
    assert.equal(motion.floorDestination(motion.cameraCenter).exit, undefined);
    const back = {
      x: motion.cameraCenter.x - point.x,
      z: motion.cameraCenter.z - point.z,
    };
    motion.moveInstantly(motion.floorDestination(back));
    assert.equal(motion.screen, 'center');
  }
});

test('the planted foot stays level while the other heel lifts', () => {
  for (let i = 0; i < 60; i++) {
    const phase = (i * Math.PI) / 30;
    const hip = 0.724 - 0.126 * Math.sin(phase) ** 2;
    const { thigh, knee, ankle } = legPose(phase, 1, hip);
    const height =
      hip - legSegment * (Math.cos(thigh) + Math.cos(thigh + knee));
    if (Math.cos(phase) <= 0) {
      assert.ok(Math.abs(height - 0.11) < 0.001);
      assert.ok(Math.abs(thigh + knee + ankle) < 0.001);
    } else {
      assert.ok(height >= 0.109);
    }
  }
});
test('desktop lifts share the row between the title and name', () => {
  assert.ok(plan.maxX >= 4 * tileSize);
  const { about, projects, links } = plan.lifts;
  assert.deepEqual(
    [about.center, projects.center, links.center],
    [
      { x: -4, z: -2 },
      { x: 0, z: -2 },
      { x: 4, z: -2 },
    ],
  );
});

test('the middle row starts at C4 and the projects lift plays A4', () => {
  const row = [];
  for (let x = -plan.maxX; x <= plan.maxX; x += tileSize) {
    row.push(tileMidi({ x, z: 0 }));
  }
  assert.deepEqual(row, [60, 62, 64, 65, 67, 69, 71, 72, 74]);
  assert.equal(tileFrequency(plan.lifts.projects.center), 440);
});

test('north and east advance one natural note across the entire floor', () => {
  const pitches = new Map();
  for (const screen of screenIds) {
    const center = origin(screen, plan);
    for (let dx = -plan.maxX; dx <= plan.maxX; dx += tileSize) {
      for (let dz = -plan.maxZ; dz <= plan.maxZ; dz += tileSize) {
        const x = center.x + dx;
        const z = center.z + dz;
        pitches.set(`${x},${z}`, tileMidi({ x, z }));
      }
    }
  }
  assert.equal(pitches.size, 315);
  for (const [key, midi] of pitches) {
    const [x, z] = key.split(',').map(Number);
    assert.equal(midi, tileMidi({ x, z }));
    assert.ok([0, 2, 4, 5, 7, 9, 11].includes(midi % 12));
    const next = midi + ([4, 11].includes(midi % 12) ? 1 : 2);
    for (const adjacent of [`${x + tileSize},${z}`, `${x},${z - tileSize}`]) {
      if (pitches.has(adjacent)) assert.equal(pitches.get(adjacent), next);
    }
  }
});

test('footfalls follow both feet and pause with the player during a switch', () => {
  const motion = new Motion(plan);
  motion.walk({ x: motion.position.x + tileSize, z: motion.position.z });
  motion.update(0.07);
  assert.equal(footfalls(motion.stride), 0);
  motion.update(0.01);
  assert.equal(footfalls(motion.stride), 1);
  motion.startSwitch();
  motion.update(1);
  assert.equal(footfalls(motion.stride), 1);
  advanceUntil(motion, 'idle');
  assert.equal(footfalls(motion.stride), 2);
});

test('the desktop walking cadence stays fixed at 300 ms per tile', () => {
  const motion = new Motion(plan);
  motion.walk({ x: motion.position.x + tileSize, z: motion.position.z });
  const start = motion.position.x;
  motion.update(0.15);
  assert.equal(motion.position.x, start + tileSize / 2);
  motion.update(0.15);
  assert.equal(motion.action.kind, 'idle');
});

test('the language tile occupies the bottom right corner', () => {
  assert.deepEqual(plan.flag, { x: plan.maxX, z: plan.maxZ });
  assert.equal(tileAt(plan.flag, plan), undefined);
  assert.equal(edgeAt(plan.flag, 'center', plan), undefined);
});

test('the sound tile flips independently without moving the lifts or changing the walk target', () => {
  const motion = new Motion(plan);
  const target = { x: 0, z: 0 };
  motion.walk(target);
  motion.startSwitch('mute');
  motion.update(0.5);
  assert.equal(motion.action.control, 'mute');
  assert.equal(motion.switchProgress, 0.5);
  for (const lift of Object.values(plan.lifts)) {
    assert.equal(motion.platformHeight(lift.id), 0);
  }
  advanceUntil(motion, 'idle');
  assert.deepEqual(motion.position, target);
});

test('switching languages carries a player on any lift and resumes their walk', () => {
  for (const lift of Object.values(plan.lifts)) {
    const motion = new Motion(plan);
    motion.moveInstantly(lift.center);
    const target = { x: 0, z: 2 };
    motion.walk(target);
    motion.update(0.06);
    const position = { ...motion.position };
    motion.startSwitch();
    motion.update(0.1);
    assert.ok(motion.platformHeight(lift.id) < 0);
    assert.equal(motion.height, motion.platformHeight(lift.id));
    motion.startSwitch();
    motion.walk('links');
    motion.update(0.4);
    assert.equal(motion.switchProgress, 0.5);
    assert.ok(motion.height < -3);
    motion.update(0.17);
    assert.equal(motion.height, motion.platformHeight(lift.id));
    assert.ok(motion.height > -3 && motion.height < 0);
    advanceUntil(motion, 'walking');
    assert.deepEqual(motion.position, position);
    assert.equal(motion.height, 0);
    advanceUntil(motion, 'idle');
    assert.deepEqual(motion.position, target);
  }
});

test('switching leaves the rest of the floor in place and cannot interrupt entry', () => {
  const motion = new Motion(plan);
  motion.startSwitch();
  motion.update(0.5);
  assert.equal(motion.height, 0);
  assert.ok(motion.platformHeight('projects') < -3);
  advanceUntil(motion, 'idle');
  motion.walk('projects');
  advanceUntil(motion, 'descending');
  motion.startSwitch();
  assert.equal(motion.action.kind, 'descending');
});

test('lift travel is staggered in both directions and concealed at the language swap', () => {
  for (let cycle = 0; cycle < 12; cycle++) {
    const motion = new Motion(plan);
    motion.startSwitch();
    const heights = () =>
      Object.values(plan.lifts).map((lift) => motion.platformHeight(lift.id));
    motion.update(0.2);
    assert.equal(new Set(heights()).size, 3);
    motion.update(0.1);
    assert.equal(heights().filter((y) => y === -3.4).length, 1);
    motion.update(0.2);
    assert.ok(heights().every((y) => y === -3.4));
    motion.update(0.33);
    assert.equal(heights().filter((y) => y === 0).length, 1);
    motion.update(0.11);
    assert.equal(heights().filter((y) => y === 0).length, 2);
    motion.update(0.07);
    assert.ok(heights().every((y) => y === 0));
    assert.equal(motion.action.kind, 'idle');
  }
});
