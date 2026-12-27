import { createLiftTimings, liftHeight } from './languageMotion.ts';
import { MathUtils } from 'three';
import {
  elevation,
  tileSize,
  tileAt,
  onGlass,
  type FloorPlan,
  type Point,
  type SectionId,
  type SectionRoom,
} from './floorPlan.ts';
import {
  containsTile,
  edgeAt,
  exitPath,
  neighbor,
  origin,
  walkablePoint,
  type Direction,
  type Screen,
} from './screens.ts';

export type Destination = Point | SectionId | { exit: Direction; point: Point };

type Travel =
  | { kind: 'idle' }
  | { kind: 'walking'; target: Point; destination: Destination };

type Action =
  | Travel
  | {
      kind: 'switching';
      elapsed: number;
      resume: Travel;
      riding: SectionId | undefined;
      control: 'language' | 'mute';
      timings?: ReturnType<typeof createLiftTimings>;
    }
  | { kind: 'settling'; elapsed: number }
  | { kind: 'arriving'; section: SectionRoom; elapsed: number }
  | {
      kind: 'crossing';
      next: Screen;
      edge: Point;
      entry: Point;
      elapsed: number;
    }
  | {
      kind: 'descending' | 'finished';
      section: SectionId;
      elapsed: number;
    };

const walkingSpeed = tileSize / 0.3;
const flipSeconds = 1;
const levitationSeconds = 0.144;
const descentSeconds = 0.84;
const fadeSeconds = 0.38;
const landingSeconds = 1.55;
export const settleSeconds = 0.24;
const crossingSeconds = 0.54;

function interpolate(start: Point, end: Point, t: number): Point {
  return {
    x: MathUtils.lerp(start.x, end.x, t),
    z: MathUtils.lerp(start.z, end.z, t),
  };
}

export class Motion {
  action: Action = { kind: 'idle' };
  screen: Screen = 'center';
  position: Point;
  heading = -0.28;
  stride = 0;
  height = 0;
  private readonly plan: FloorPlan;

  constructor(plan: FloorPlan) {
    this.plan = plan;
    this.position = { ...plan.start };
  }

  startArrival(
    section: SectionRoom = this.plan.room === 'lobby'
      ? 'projects'
      : this.plan.room,
  ) {
    this.position =
      this.plan.room === 'lobby'
        ? this.plan.lifts[section].center
        : this.plan.arrival;
    this.height = this.entryHeight;
    this.action = { kind: 'arriving', section, elapsed: 0 };
  }

  private get entryHeight() {
    // Project the front edge above the top of the orthographic view,
    // leaving a full tile of clearance for the underside of the slab.
    const distance = this.plan.depth / 2 + this.position.z + tileSize / 2;
    return distance * Math.tan(elevation) + tileSize;
  }

  get liftProgress() {
    if (this.action.kind !== 'descending') return this.landingProgress;
    return MathUtils.clamp(
      (this.action.elapsed - levitationSeconds) /
        (descentSeconds - levitationSeconds),
      0,
      1,
    );
  }

  get landingProgress() {
    if (this.action.kind !== 'arriving') return 0;
    return MathUtils.clamp(
      (this.action.elapsed - fadeSeconds) / landingSeconds,
      0,
      1,
    );
  }

  get shake() {
    if (this.action.kind !== 'settling') return 0;
    const t = this.action.elapsed / settleSeconds;
    return 0.11 * Math.cos(5 * Math.PI * t) * (1 - t) ** 2;
  }

  get roomOpacity() {
    const action = this.action;
    if (action.kind === 'arriving')
      return MathUtils.smoothstep(action.elapsed, 0, fadeSeconds);
    if (action.kind === 'descending' || action.kind === 'finished') {
      return (
        1 -
        MathUtils.smoothstep(
          action.elapsed,
          descentSeconds,
          descentSeconds + fadeSeconds,
        )
      );
    }
    return 1;
  }

  get onGlass() {
    return this.plan.room === 'projects' && onGlass(this.position);
  }

  get seated() {
    const { desk, room } = this.plan;
    const state =
      this.action.kind === 'switching' ? this.action.resume : this.action;
    return (
      room === 'projects' &&
      state.kind === 'idle' &&
      this.position.x === desk.x &&
      this.position.z === desk.z
    );
  }

  get locked() {
    return this.action.kind !== 'idle' && this.action.kind !== 'walking';
  }

  startSwitch(control: 'language' | 'mute' = 'language') {
    const resume = this.action;
    if (
      this.screen !== 'center' ||
      (resume.kind !== 'walking' && resume.kind !== 'idle')
    )
      return;
    this.action = {
      kind: 'switching',
      elapsed: 0,
      resume,
      riding: tileAt(this.position, this.plan)?.id,
      control,
      timings: control === 'language' ? createLiftTimings() : undefined,
    };
  }

  get switchProgress() {
    return this.action.kind === 'switching'
      ? this.action.elapsed / flipSeconds
      : 0;
  }

  platformHeight(id: SectionId) {
    if (!this.plan.activeLifts.some((lift) => lift.id === id)) return 0;
    if (this.action.kind !== 'switching' || !this.action.timings) return 0;
    return liftHeight(this.switchProgress, this.action.timings[id]);
  }

  get cameraCenter() {
    const current = origin(this.screen, this.plan);
    if (this.action.kind !== 'crossing') return current;
    const { next, elapsed } = this.action;
    return interpolate(
      current,
      origin(next, this.plan),
      MathUtils.smoothstep(elapsed, 0, crossingSeconds),
    );
  }

  // The glass is traversable, but only perimeter tiles accept destinations.
  private acceptsFloorPoint(point: Point) {
    if (this.plan.room === 'lobby') return true;
    if (this.plan.hasSign) return containsTile(point, 'center', this.plan);
    return (
      containsTile(point, 'center', this.plan) &&
      !onGlass(walkablePoint(point, 'center', this.plan))
    );
  }

  floorDestination(point: Point): Destination | undefined {
    if (!this.acceptsFloorPoint(point)) return;
    const lift = this.screen === 'center' && tileAt(point, this.plan);
    if (lift) return lift.id;
    if (containsTile(point, this.screen, this.plan)) return point;
    const exit = edgeAt(point, this.screen, this.plan);
    return exit ? { exit, point } : undefined;
  }

  targetFor(destination: Destination): Point | undefined {
    if (typeof destination === 'string') {
      if (this.screen === 'center')
        return this.plan.activeLifts.find((lift) => lift.id === destination)
          ?.center;
      return;
    }
    if ('exit' in destination) {
      if (
        this.plan.room !== 'lobby' ||
        !neighbor(this.screen, destination.exit)
      )
        return;
      return exitPath(
        destination.point,
        this.screen,
        destination.exit,
        this.plan,
      ).entry;
    }
    if (this.acceptsFloorPoint(destination))
      return walkablePoint(destination, this.screen, this.plan);
  }

  walk(destination: Destination) {
    if (this.locked) return;
    const target = this.targetFor(destination);
    if (!target) return;
    // Walk to the boundary first, then pan with the step onto the selected tile.
    const approach =
      typeof destination !== 'string' && 'exit' in destination
        ? exitPath(destination.point, this.screen, destination.exit, this.plan)
            .edge
        : target;
    this.action = { kind: 'walking', target: approach, destination };
    return target;
  }

  moveInstantly(destination: Exclude<Destination, SectionId>) {
    if (this.locked) return;
    const target = this.targetFor(destination);
    if (!target) return;
    if ('exit' in destination) {
      const next = neighbor(this.screen, destination.exit);
      if (!next) return;
      this.screen = next;
    }
    this.position = target;
    this.action = { kind: 'idle' };
  }

  private turnTowards(angle: number, seconds: number) {
    const difference = angle - this.heading;
    const shortest = Math.atan2(Math.sin(difference), Math.cos(difference));
    this.heading += MathUtils.clamp(shortest, -seconds * 20, seconds * 20);
  }

  private arrive(destination: Destination) {
    if (typeof destination === 'string') {
      this.action = { kind: 'descending', section: destination, elapsed: 0 };
    } else if ('exit' in destination) {
      const next = neighbor(this.screen, destination.exit);
      if (!next) return;
      const path = exitPath(
        destination.point,
        this.screen,
        destination.exit,
        this.plan,
      );
      this.action = { kind: 'crossing', next, ...path, elapsed: 0 };
    } else {
      this.action = { kind: 'idle' };
    }
  }

  update(seconds: number) {
    const action = this.action;
    if (action.kind === 'idle' || action.kind === 'finished') return;
    if (action.kind === 'walking') {
      const dx = action.target.x - this.position.x;
      const dz = action.target.z - this.position.z;
      const distance = Math.hypot(dx, dz);
      const travel = Math.min(distance, seconds * walkingSpeed);
      if (distance > 0) {
        this.turnTowards(Math.atan2(dx, dz), seconds);
        this.position = interpolate(
          this.position,
          action.target,
          travel / distance,
        );
        this.stride += (travel / tileSize) * 2 * Math.PI;
      }
      if (distance <= travel) {
        this.position = action.target;
        this.arrive(action.destination);
      }
      return;
    }

    action.elapsed += seconds;
    if (action.kind === 'arriving') {
      // Hold the platform above its socket until the room is fully visible.
      const progress = this.landingProgress;
      this.height =
        this.entryHeight * (1 - MathUtils.smoothstep(progress, 0, 1));
      if (progress === 1) this.action = { kind: 'settling', elapsed: 0 };
    } else if (action.kind === 'settling') {
      if (action.elapsed >= settleSeconds) this.action = { kind: 'idle' };
    } else if (action.kind === 'switching') {
      this.height = action.riding ? this.platformHeight(action.riding) : 0;
      if (action.elapsed >= flipSeconds) {
        this.height = 0;
        this.action = action.resume;
      }
    } else if (action.kind === 'crossing') {
      const progress = Math.min(1, action.elapsed / crossingSeconds);
      this.turnTowards(
        Math.atan2(
          action.entry.x - action.edge.x,
          action.entry.z - action.edge.z,
        ),
        seconds,
      );
      this.position = interpolate(action.edge, action.entry, progress);
      const distance = Math.hypot(
        action.entry.x - action.edge.x,
        action.entry.z - action.edge.z,
      );
      const elapsed = Math.min(
        seconds,
        crossingSeconds - (action.elapsed - seconds),
      );
      this.stride +=
        ((distance / tileSize) * 2 * Math.PI * elapsed) / crossingSeconds;
      if (progress === 1) {
        this.screen = action.next;
        this.action = { kind: 'idle' };
      }
    } else {
      // The platform floats up slightly before sinking into the shaft.
      this.height =
        0.075 * MathUtils.smoothstep(action.elapsed, 0, levitationSeconds) -
        3.475 *
          MathUtils.smoothstep(
            action.elapsed,
            levitationSeconds,
            descentSeconds,
          );
      if (action.elapsed >= descentSeconds + fadeSeconds)
        action.kind = 'finished';
    }
  }
}
