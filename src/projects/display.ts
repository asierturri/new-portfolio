import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import type { Language } from '../language';
import { catalog } from './catalog';
import { display } from './displayLayout';

export interface DisplayState {
  power: number;
  selected: number | null;
  hover: number | null;
  pointer?: { x: number; y: number };
}

export function createDisplay() {
  const { width, height, firstRow, rowHeight } = display;
  const canvas = document.createElement('canvas');
  const scale = 4;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const frame = document.createElement('canvas');
  frame.width = canvas.width;
  frame.height = canvas.height;
  const output = frame.getContext('2d')!;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  const texture = new CanvasTexture(frame);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = texture.magFilter = LinearFilter;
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
    ctx.font = 'bold ' + size + 'px "Courier New", monospace';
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
      folder(19, y + 16, ink);
      text(item.name[lang], 45, y + 20, 14, ink);
      text(item.tech, 45, y + 35, 11, active ? black : '#d0d0d0');
    });
    text(
      lang === 'en' ? 'SELECT A PROJECT' : 'SELECCIONA UN PROYECTO',
      12,
      height - 16,
      12,
      '#bbb',
    );
  }

  function detail(lang: Language, index: number, focused: boolean) {
    const item = catalog[index];
    text(item.tech, 14, 66, 13, '#bbb');
    ctx.font = 'bold 13px "Courier New", monospace';
    let line = '';
    let y = 91;
    for (const word of item.description[lang].split(' ')) {
      if (ctx.measureText(line + word).width > width - 28) {
        text(line, 14, y, 13);
        y += 18;
        line = '';
      }
      line += word + ' ';
    }
    text(line, 14, y, 13);
    ctx.fillStyle = focused ? white : '#303030';
    ctx.fillRect(8, display.back, width - 16, display.backHeight);
    text(
      lang === 'en' ? '<  BACK TO LIST' : '<  VOLVER AL LISTADO',
      18,
      display.back + 24,
      13,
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
      text(title, 12, 25, selected === null ? 20 : 16, black);
      text(
        selected === null
          ? '0' + catalog.length
          : '0' + (selected + 1) + ' / 0' + catalog.length,
        width - (selected === null ? 30 : 62),
        25,
        13,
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
    const power = state?.power ?? 1;
    const w = frame.width;
    const h = frame.height;
    output.fillStyle = '#000';
    output.fillRect(0, 0, w, h);
    // A CRT opens from a point into a horizontal beam, then expands vertically.
    const span = Math.min(1, power / 0.32);
    const sweep = Math.max(0, (power - 0.32) / 0.68);
    const visible = Math.round(h * sweep * (2 - sweep));
    if (visible > 0) output.drawImage(canvas, 0, (h - visible) / 2, w, visible);
    if (power < 1) {
      output.fillStyle = 'rgba(255,255,255,' + (1 - sweep) ** 2 + ')';
      output.fillRect(
        (w * (1 - span)) / 2,
        (h - visible) / 2 - 2,
        w * span,
        visible + 4,
      );
    }
    texture.needsUpdate = true;
  }
  return { texture, paint };
}
