import { tileSize, type Point } from './floorPlan.ts';
import type { Motion } from './motion';
import { createStoneSound } from './stoneSound.ts';

const majorScale = [0, 2, 4, 5, 7, 9, 11];
const middleC = 60;

// Anchor G4 at the world origin. North and east each advance one scale
// degree, even across screens. Floor division keeps lower octaves in tune.
export function tileMidi(point: Point): number {
  const degree = 4 + (point.x - point.z) / tileSize;
  const octave = Math.floor(degree / majorScale.length);
  const index = degree - octave * majorScale.length;
  return middleC + 12 * octave + majorScale[index];
}

export function tileFrequency(point: Point) {
  return 440 * 2 ** ((tileMidi(point) - 69) / 12);
}

const muteKey = 'portfolio-muted';

export function createTileSound() {
  let muted = false;
  try {
    muted = localStorage.getItem(muteKey) === 'true';
  } catch {
    // Storage is optional in private browsing.
  }
  let context: AudioContext | undefined;
  let effects: ReturnType<typeof createStoneSound> | undefined;

  function play(point: Point) {
    if (muted || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume().catch(() => {});
      const now = context.currentTime;
      const tone = context.createOscillator();
      tone.frequency.value = tileFrequency(point);
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(0, now);
      // Soften the upper register on the north and east screens.
      const gain = 0.055 * Math.min(1, 784 / tone.frequency.value);
      envelope.gain.linearRampToValueAtTime(gain, now + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.63);
      tone.connect(envelope).connect(context.destination);
      tone.start(now);
      tone.stop(now + 0.65);
      effects ??= createStoneSound(context);
    } catch {
      // Navigation must still work when audio is unavailable.
    }
  }

  function dispose() {
    effects = undefined;
    void context?.close().catch(() => {});
    context = undefined;
  }

  return {
    play,
    dispose,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      // Closing also discards pending footsteps and the tails of previous notes.
      if (muted) dispose();
      try {
        localStorage.setItem(muteKey, String(muted));
      } catch {
        // Keep the preference for this visit even if storage is blocked.
      }
    },
    update(motion: Motion) {
      try {
        // The arrival runs in a new document, before the first local click.
        if (
          motion.action.kind === 'arriving' &&
          !muted &&
          window.AudioContext
        ) {
          context ??= new AudioContext();
          if (context.state === 'running')
            effects ??= createStoneSound(context);
        }
        effects?.(motion);
      } catch {
        dispose();
      }
    },
    syncVisibility() {
      if (!context) return;
      const change = document.hidden ? context.suspend() : context.resume();
      void change.catch(() => {});
    },
  };
}
