import { elevation } from './floorPlan';

// Single-line capitals in a 6 x 10 design space. The accent sits above the cap.
const paths: Record<string, string> = {
  A: 'M0 10L3 0L6 10M1.2 6H4.8',
  B: 'M0 10V0H3.5Q6 0 6 2.5T3.5 5H0M3.5 5Q6 5 6 7.5T3.5 10H0',
  C: 'M6 2Q5.5 0 3 0Q0 0 0 3V7Q0 10 3 10Q5.5 10 6 8',
  E: 'M6 0H0V10H6M0 5H5',
  F: 'M6 0H0V10M0 5H5',
  I: 'M1 0H5M3 0V10M1 10H5',
  J: 'M1 0H6M5 0V7.5Q5 10 2.5 10T0 7.5',
  K: 'M0 0V10M6 0L0 6M2.4 3.6L6 10',
  L: 'M0 0V10H6',
  M: 'M0 10V0L3 5.5L6 0V10',
  N: 'M0 10V0L6 10V0',
  O: 'M0 3Q0 0 3 0T6 3V7Q6 10 3 10T0 7Z',
  P: 'M0 10V0H3.5Q6 0 6 2.5T3.5 5H0',
  S: 'M6 1.5Q5.5 0 3 0Q0 0 0 2.5Q0 4.5 3 5T6 7.5Q6 10 3 10Q.5 10 0 8.5',
  T: 'M0 0H6M3 0V10',
  U: 'M0 0V7Q0 10 3 10T6 7V0',
  Y: 'M0 0L3 5L6 0M3 5V10',
};
paths.R = paths.P + 'M2.5 5L6 10';
paths.Ú = paths.U + 'M2.5 -2L4 -3.5';
paths.Í = paths.I + 'M2.5 -2L4 -3.5';

export function drawLetters(
  context: CanvasRenderingContext2D,
  text: string,
  centerY: number,
  width: number,
  height: number,
  stroke: number,
) {
  const letters = Array.from(text.toUpperCase());
  const advance = 9.5;
  const span = (letters.length - 1) * advance + 6;
  context.save();
  context.translate((context.canvas.width - width) / 2, centerY - height / 2);
  // Stretch the paths, not the pen. Compensate for the foreshortened Z axis.
  const projection = Math.sin(elevation);
  context.scale(1, 1 / projection);
  const transform = new DOMMatrix().scale(
    width / span,
    (height * projection) / 10,
  );
  context.strokeStyle = '#fff';
  context.lineWidth = stroke;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  for (const letter of letters) {
    if (paths[letter]) {
      const glyph = new Path2D();
      glyph.addPath(new Path2D(paths[letter]), transform);
      context.stroke(glyph);
    }
    context.translate((advance * width) / span, 0);
  }
  context.restore();
}
