import { turnProgress } from './tileMotion.ts';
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
  const turn = band(290, 0.7);
  turn.filter.type = 'lowpass';
  const thump = band(175, 2.8);
  const grit = band(1350, 0.9);

  // A low breath of air and a soft hum follow both halves of the journey.
  const air = band(320, 0.65);
  air.filter.type = 'lowpass';
  const hum = context.createOscillator();
  const level = context.createGain();
  level.gain.value = 0;
  hum.connect(level).connect(room);
  hum.start();

  function glide(progress: number) {
    const now = context.currentTime;
    const speed = 4 * progress * (1 - progress);
    air.filter.frequency.setTargetAtTime(380 - 180 * progress, now, 0.08);
    air.gain.setTargetAtTime(0.085 * speed, now, 0.07);
    hum.frequency.setTargetAtTime(168 - 64 * progress, now, 0.055);
    level.gain.setTargetAtTime(0.014 * speed, now, 0.07);
  }

  const heel = band(155, 1.15);
  const sole = band(540, 0.85);
  const brush = band(1050, 1.4);

  function stoneStep(step: number) {
    const now = context.currentTime;
    const weight = (step % 2 ? 0.9 : 1) * (0.9 + Math.random() * 0.2);
    const roll = 0.022 + Math.random() * 0.012;
    heel.filter.frequency.value = 140 + Math.random() * 26;
    sole.filter.frequency.value = 430 + Math.random() * 130;

    // Roll from heel to sole within one stride, leaving a gap before the next foot.
    function contact(
      gain: AudioParam,
      delay: number,
      attack: number,
      peak: number,
      length: number,
    ) {
      const start = now + delay;
      gain.setValueAtTime(0, start);
      gain.linearRampToValueAtTime(peak * weight, start + attack);
      gain.exponentialRampToValueAtTime(0.0001, start + length);
      gain.setValueAtTime(0, start + length + 0.001);
    }
    contact(heel.gain, 0, 0.007, 0.15, 0.105);
    contact(sole.gain, roll, 0.005, 0.045, 0.068);
    contact(brush.gain, roll, 0.018, 0.012, 0.078);
  }

  function impact(strength = 1) {
    const now = context.currentTime;
    const variation = 0.9 + Math.random() * 0.2;
    thump.filter.frequency.value = 105 * variation;
    grit.filter.frequency.value = 780 * variation;
    function strike(gain: AudioParam, volume: number, duration: number) {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(volume * variation * strength, now + 0.004);
      gain.exponentialRampToValueAtTime(0.0001, now + duration);
      gain.setValueAtTime(0, now + duration + 0.001);
    }
    strike(thump.gain, 0.95, 0.25);
    strike(grit.gain, 0.13, 0.075);
  }

  function landingImpact() {
    impact();
    const now = context.currentTime;
    const end = now + settleSeconds;
    const rumble = context.createOscillator();
    const gain = context.createGain();
    rumble.frequency.setValueAtTime(155, now);
    rumble.frequency.exponentialRampToValueAtTime(48, end);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.145, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    rumble.connect(gain).connect(room);
    rumble.start(now);
    rumble.stop(end);

    // A short, brighter stone knock survives speakers that roll off bass.
    const knock = context.createOscillator();
    const body = context.createGain();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(640, now);
    knock.frequency.exponentialRampToValueAtTime(185, now + 0.11);
    body.gain.setValueAtTime(0, now);
    body.gain.linearRampToValueAtTime(0.16, now + 0.004);
    body.gain.exponentialRampToValueAtTime(0.035, now + 0.075);
    body.gain.exponentialRampToValueAtTime(0.0001, end);
    knock.connect(body).connect(room);
    knock.start(now);
    knock.stop(end);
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
  let riding = false;
  let turning = false;
  let settling = false;

  return function update(motion: Motion) {
    const count = footfalls(motion.stride);
    if (steps !== undefined && count > steps) {
      if (motion.onGlass) glassStep();
      else stoneStep(count);
    }
    steps = count;

    // Sample the actual lifts so random arrival times and pauses stay in sync.
    const { action } = motion;
    const now = context.currentTime;
    const landed = action.kind === 'settling';
    if (landed && !settling) landingImpact();
    settling = landed;
    if (action.kind === 'arriving' || action.kind === 'descending') {
      glide(motion.liftProgress);
      riding = true;
      return;
    }
    if (riding) glide(1);
    riding = false;
    const moving = action.kind === 'switching';
    if (!turning && !moving) return;
    if (!turning) impact(0.12);
    turning = moving;
    let movement = 0;
    for (const id of ['about', 'projects', 'links', 'menu'] as const) {
      const height = motion.platformHeight(id);
      const previous = heights[id];
      heights[id] = height;
      if (previous < 0 && height === 0 && moving) impact(0.16);
      if (Math.abs(height - previous) > Math.abs(movement))
        movement = height - previous;
    }

    // The last lift still changes height on the final frame. Release both
    // loops here because the animation may stop before another update.
    if (!moving) {
      impact(0.28);
      stone.gain.setTargetAtTime(0, now, 0.04);
      turn.gain.setTargetAtTime(0, now, 0.035);
      return;
    }

    if (movement !== 0) {
      stone.filter.frequency.setTargetAtTime(
        movement > 0 ? 175 : 115,
        now,
        0.06,
      );
    }
    stone.gain.setTargetAtTime(movement === 0 ? 0 : 0.075, now, 0.04);
    const progress = turnProgress(motion.switchProgress);
    // Match the tile's smoothstep velocity, with a little friction at each rim.
    const speed = 4 * progress * (1 - progress);
    const friction = speed * (1 - speed);
    turn.gain.setTargetAtTime(0.034 * speed + 0.15 * friction, now, 0.035);
  };
}
