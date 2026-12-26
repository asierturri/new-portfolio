import { MathUtils } from 'three';

export const legSegment = 0.32;

// The legs face +Z. Solve the two equal segments from the ankle position
// so the supporting foot stays level while the other heel lifts.
export function legPose(phase: number, weight: number, hipHeight: number) {
  const forward = Math.sin(phase) * 0.39 * weight;
  const swing = Math.max(0, Math.cos(phase));
  const lift = swing ** 2 * (0.18 - 0.08 * Math.sin(phase)) * weight;
  const drop = hipHeight - 0.11 - lift;
  const reach = Math.hypot(forward, drop);
  const bend = Math.acos(MathUtils.clamp(reach / (2 * legSegment), 0, 1));
  const thigh = -Math.atan2(forward, drop) - bend;
  const knee = 2 * bend;
  const ankle = -thigh - knee + lift * 1.65;
  return { thigh, knee, ankle };
}
