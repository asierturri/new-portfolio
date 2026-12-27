import type { Language } from '../language';
import type { BufferGeometry } from 'three';
import { destinations } from '../navigation';
import { createMask, engrave } from './engraving';
import type { SectionId } from './floorPlan';
import { icons } from './icons';
import { drawLetters } from './lettering';
import type { Surface } from './lighting';

export function createLiftLabel(
  id: SectionId,
  language: Language,
  rim: BufferGeometry,
  surface: Surface,
) {
  const context = createMask(360);

  drawLetters(
    context,
    language === 'en' ? destinations[id].en : destinations[id].title,
    258,
    id === 'projects' ? 324 : id === 'menu' ? 188 : 288,
    73,
    10,
  );
  context.fillStyle = '#fff';
  context.translate(136, 44);
  context.scale(5.5, 7.5);
  context.fill(new Path2D(icons[id]), 'evenodd');

  const geometry = engrave(rim, context.canvas, 180, 0.048);
  const material = surface(0x828282);
  material.vertexColors = true;
  return { geometry, material };
}
