import { MathUtils } from 'three';
import type { SectionId } from './floorPlan.ts';

interface Timing {
  bottom: number;
  rise: number;
  top: number;
}

// Draw from separate time bands so the three arrivals never coincide.
export function createLiftTimings(): Record<SectionId, Timing> {
  const bottoms = [0.24, 0.34, 0.44];
  const tops = [0.78, 0.89, 1];
  function draw(times: number[]) {
    const index = Math.floor(Math.random() * times.length);
    const [time] = times.splice(index, 1);
    return time === 1 ? time : time + MathUtils.randFloat(-0.02, 0.02);
  }
  function timing() {
    return {
      bottom: draw(bottoms),
      rise: MathUtils.randFloat(0.51, 0.56),
      top: draw(tops),
    };
  }
  const projects = timing();
  return { about: timing(), projects, links: timing(), menu: projects };
}

export function liftHeight(progress: number, timing: Timing) {
  const down = MathUtils.smoothstep(progress, 0, timing.bottom);
  const up = MathUtils.smoothstep(progress, timing.rise, timing.top);
  return 3.4 * (up - down);
}
