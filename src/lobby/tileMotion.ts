import { MathUtils, Matrix4, type InstancedMesh } from 'three';
import { tileCenter, type Point } from './floorPlan.ts';

export function turnProgress(progress: number) {
  return MathUtils.clamp((progress - 0.24) / 0.52, 0, 1);
}

export function flipPose(progress: number, thickness: number) {
  const rise = MathUtils.smoothstep(progress, 0, 0.24);
  const turn = MathUtils.smoothstep(turnProgress(progress), 0, 1);
  const settle = MathUtils.smoothstep(progress, 0.76, 1);
  // Clear the adjacent top edges before the corners swing out.
  return { height: (thickness + 0.08) * (rise - settle), turn };
}

const pressDepth = 0.34;
const downMs = 90;
const holdMs = 55;
const durationMs = 320;

function key({ x, z }: Point) {
  return tileCenter(x) + ',' + tileCenter(z);
}

type Offset = (height: number) => void;

export function createTilePresses() {
  const surfaces = new Map<string, Offset[]>();
  const active = new Map<
    string,
    { start: number; initial: number; height: number }
  >();
  const matrix = new Matrix4();

  function register(point: Point, move: Offset) {
    const id = key(point);
    const parts = surfaces.get(id) ?? [];
    parts.push(move);
    surfaces.set(id, parts);
  }

  // Capture the instance index before the next tile is added to the batch.
  function registerInstance(
    point: Point,
    batch: InstancedMesh,
    index: number,
    rest: number,
  ) {
    register(point, (height) => {
      matrix.makeTranslation(point.x, rest + height, point.z);
      batch.setMatrixAt(index, matrix);
      batch.instanceMatrix.needsUpdate = true;
    });
  }

  function press(point: Point, now = performance.now()) {
    const id = key(point);
    const initial = active.get(id)?.height ?? 0;
    active.set(id, { start: now, initial, height: initial });
  }

  function update(now = performance.now()) {
    for (const [id, pulse] of active) {
      const elapsed = now - pulse.start;
      const down = MathUtils.smoothstep(elapsed, 0, downMs);
      const up = MathUtils.smoothstep(elapsed, downMs + holdMs, durationMs);
      pulse.height =
        MathUtils.lerp(pulse.initial, -pressDepth, down) * (1 - up);
      for (const move of surfaces.get(id) ?? []) move(pulse.height);
      if (elapsed >= durationMs) active.delete(id);
    }
    return active.size > 0;
  }

  function heightAt(point: Point) {
    return active.get(key(point))?.height ?? 0;
  }

  return { register, registerInstance, press, update, heightAt };
}
