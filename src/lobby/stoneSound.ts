import { settleSeconds, type Motion } from './motion.ts';

// Each foot touches down at the peak of its forward swing.
export function footfalls(stride: number) {
  return Math.floor(stride / Math.PI + 0.5);
}

export function createStoneSound(context: AudioContext) {
  const noise = context.createBuffer(
    1,
    context.sampleRate * 4,
    context.sampleRate,
  );
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const room = context.createGain();
  room.connect(context.destination);
  // A quiet reflection gives the stone a sense of space without blurring the notes.
  const reflection = context.createDelay();
  reflection.delayTime.value = 0.079;
  const echo = context.createGain();
  echo.gain.value = 0.16;
  room.connect(reflection).connect(echo).connect(context.destination);

  function band(hz: number, resonance: number) {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = resonance;
    const level = context.createGain();
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(room);
    source.start(0, Math.random() * noise.duration);
    return { filter, gain: level.gain };
  }

  // Keep the room tone below the hiss of the stone and footstep layers.
  const wind = band(125, 0.65);
  wind.filter.type = 'lowpass';
  wind.gain.setTargetAtTime(0.032, context.currentTime, 1.4);
  const breeze = context.createOscillator();
  breeze.frequency.value = 0.084;
  const depth = context.createGain();
  depth.gain.value = 30;
  breeze.connect(depth).connect(wind.filter.frequency);
  breeze.start();

  const stone = band(145, 1.1);
  const turn = band(760, 0.85);
  const thump = band(175, 2.8);
  const grit = band(1350, 0.9);

  function impact(heavy: boolean) {
    const now = context.currentTime;
    const variation = 0.9 + Math.random() * 0.2;
    thump.filter.frequency.value = (heavy ? 105 : 205) * variation;
    grit.filter.frequency.value = (heavy ? 780 : 1450) * variation;
    function strike(gain: AudioParam, volume: number, duration: number) {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(volume * variation, now + 0.004);
      gain.exponentialRampToValueAtTime(0.0001, now + duration);
      gain.setValueAtTime(0, now + duration + 0.001);
    }
    strike(thump.gain, heavy ? 0.95 : 0.54, heavy ? 0.25 : 0.13);
    strike(grit.gain, heavy ? 0.13 : 0.08, 0.075);
  }

  function landingImpact() {
    impact(true);
    const now = context.currentTime;
    const end = now + settleSeconds;
    const rumble = context.createOscillator();
    const gain = context.createGain();
    rumble.frequency.setValueAtTime(115, now);
    rumble.frequency.exponentialRampToValueAtTime(48, end);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.105, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    rumble.connect(gain).connect(room);
    rumble.start(now);
    rumble.stop(end);
  }

  function glassStep() {
    // Two short, inharmonic resonances distinguish the glass from a tile note.
    const now = context.currentTime;
    const pitch = 880 + Math.random() * 100;
    for (const ratio of [1, 2.63]) {
      const ring = context.createOscillator();
      const gain = context.createGain();
      ring.frequency.value = pitch * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.026 / ratio, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      ring.connect(gain).connect(room);
      ring.start(now);
      ring.stop(now + 0.2);
    }
  }

  let steps: number | undefined;
  const heights = { about: 0, projects: 0, links: 0, menu: 0 };
  let wasMoving = false;
  let settling = false;

  return function update(motion: Motion) {
    const count = footfalls(motion.stride);
    if (steps !== undefined && count > steps) {
      if (motion.onGlass) glassStep();
      else impact(false);
    }
    steps = count;

    // Sample the actual lifts so random arrival times and pauses stay in sync.
    const { action } = motion;
    const landed = action.kind === 'settling';
    if (landed && !settling) landingImpact();
    settling = landed;
    if (action.kind === 'arriving') {
      // Follow the derivative of smoothstep so the sound tracks the slab's speed.
      const t = motion.landingProgress;
      const speed = 4 * t * (1 - t);
      const now = context.currentTime;
      stone.filter.frequency.setTargetAtTime(330 - 220 * t, now, 0.06);
      stone.gain.setTargetAtTime(0.28 * speed, now, 0.04);
      wasMoving = true;
      return;
    }
    const moving = action.kind === 'switching' || action.kind === 'descending';
    if (!wasMoving && !moving) return;
    wasMoving = moving;
    let movement = 0;
    const riding = action.kind === 'descending' || action.kind === 'finished';
    for (const id of ['about', 'projects', 'links', 'menu'] as const) {
      const height =
        riding && action.section === id
          ? motion.height
          : motion.platformHeight(id);
      const previous = heights[id];
      heights[id] = height;
      if (previous < 0 && height === 0) impact(true);
      if (Math.abs(height - previous) > Math.abs(movement))
        movement = height - previous;
    }

    const now = context.currentTime;
    // The last lift still changes height on the final frame. Release both
    // loops here because the animation may stop before another update.
    if (!moving) {
      stone.gain.setTargetAtTime(0, now, 0.04);
      turn.gain.setTargetAtTime(0, now, 0.035);
      return;
    }

    if (movement !== 0) {
      stone.filter.frequency.setTargetAtTime(
        movement > 0 ? 260 : 115,
        now,
        0.06,
      );
    }
    stone.gain.setTargetAtTime(movement === 0 ? 0 : 0.21, now, 0.04);
    const progress = motion.switchProgress;
    turn.filter.frequency.setTargetAtTime(420 + progress * 850, now, 0.05);
    turn.gain.setTargetAtTime(0.09 * Math.sin(Math.PI * progress), now, 0.035);
  };
}
