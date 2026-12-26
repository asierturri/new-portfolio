import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three';
import type { Language } from '../language';
import { catalog } from './catalog';
import { display } from './displayLayout';

export interface DisplayState {
  selected: number | null;
  hover: number | null;
  pointer?: { x: number; y: number };
}

export function createDisplay() {
  const { width, height, firstRow, rowHeight } = display;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  const white = '#f6f6f6';
  const black = '#090909';

  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    color = white,
  ) {
    ctx.fillStyle = color;
    ctx.font = size + 'px "Jersey 10", monospace';
    ctx.fillText(value, x, y);
  }

  function folder(x: number, y: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 6, 2);
    ctx.fillRect(x, y + 2, 15, 2);
    ctx.fillRect(x, y + 5, 15, 7);
  }

  function list(lang: Language, state: DisplayState) {
    catalog.forEach((item, index) => {
      const y = firstRow + index * rowHeight;
      const active = state.hover === index;
      const ink = active ? black : white;
      ctx.fillStyle = active ? white : '#242424';
      ctx.fillRect(8, y, width - 16, rowHeight - 3);
      folder(17, y + 11, ink);
      text(item.name[lang], 42, y + 23, 20, ink);
      ctx.textAlign = 'right';
      text(item.tech, width - 18, y + 22, 15, active ? black : '#bcbcbc');
      ctx.textAlign = 'left';
    });
    text(
      lang === 'en' ? 'SELECT A PROJECT' : 'SELECCIONA UN PROYECTO',
      12,
      184,
      15,
      '#bbb',
    );
  }

  function detail(lang: Language, index: number, focused: boolean) {
    const item = catalog[index];
    text(item.tech, 14, 60, 17, '#bbb');
    ctx.font = '18px "Jersey 10", monospace';
    let line = '';
    let y = 84;
    for (const word of item.description[lang].split(' ')) {
      if (ctx.measureText(line + word).width > width - 28) {
        text(line, 14, y, 18);
        y += 18;
        line = '';
      }
      line += word + ' ';
    }
    text(line, 14, y, 18);
    ctx.fillStyle = focused ? white : '#303030';
    ctx.fillRect(8, display.back, width - 16, 35);
    text(
      lang === 'en' ? '<  BACK TO LIST' : '<  VOLVER AL LISTADO',
      18,
      display.back + 24,
      19,
      focused ? black : white,
    );
  }

  let previous = '';
  function paint(lang: Language, state?: DisplayState) {
    const key = lang + JSON.stringify(state);
    if (key === previous) return;
    previous = key;
    ctx.fillStyle = state ? black : '#000';
    ctx.fillRect(0, 0, width, height);
    if (state) {
      const { selected, hover, pointer } = state;
      const title =
        selected === null
          ? lang === 'en'
            ? 'PROJECTS'
            : 'PROYECTOS'
          : catalog[selected].name[lang];
      ctx.fillStyle = white;
      ctx.fillRect(0, 0, width, 37);
      text(title, 12, 26, 26, black);
      text(
        selected === null
          ? '0' + catalog.length
          : '0' + (selected + 1) + ' / 0' + catalog.length,
        width - (selected === null ? 30 : 62),
        25,
        19,
        black,
      );
      if (selected === null) list(lang, state);
      else detail(lang, selected, hover !== null);
      if (pointer) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        const arrow = new Path2D('M0 0 V14 L4 10 L7 16 L10 14 L7 9 H13 Z');
        ctx.strokeStyle = black;
        ctx.lineWidth = 2;
        ctx.stroke(arrow);
        ctx.fillStyle = white;
        ctx.fill(arrow);
        ctx.restore();
      }
    } else {
      // Sparse reflections in the dark glass.
      ctx.fillStyle = '#242424';
      for (const [x, y] of [
        [20, 32],
        [32, 27],
        [194, 47],
        [212, 40],
        [63, 161],
        [72, 157],
        [232, 136],
      ]) {
        for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 2, y - i, 2, 1);
      }
    }
    texture.needsUpdate = true;
  }
  return { texture, paint };
}
