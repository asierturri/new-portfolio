const cues = {
  on: [210, 1460, 0.24],
  off: [910, 95, 0.26],
  move: [780, 510, 0.035],
  open: [480, 960, 0.095],
  back: [710, 350, 0.09],
} as const;

export type ConsoleCue = keyof typeof cues;

export function playConsoleCue(context: AudioContext, name: ConsoleCue) {
  const [start, end, duration] = cues[name];
  const now = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(start, now);
  tone.frequency.exponentialRampToValueAtTime(end, now + duration);
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(
    name === 'move' ? 0.019 : 0.058,
    now + 0.004,
  );
  volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  tone.connect(volume).connect(context.destination);
  tone.start(now);
  tone.stop(now + duration);
}
