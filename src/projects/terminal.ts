import { currentLanguage } from '../language';
import type { ConsoleCue } from './consoleSound';
import { catalog } from './catalog';
import { display, displayPoint } from './displayLayout';
import type { DisplayState } from './display';

// Native buttons mirror the interactive regions of the Three.js texture.
export function bindTerminal(
  panel: HTMLElement,
  signal: AbortSignal,
  redraw: () => void,
  cue: (name: ConsoleCue) => void,
  reduced: MediaQueryList,
) {
  const rows = [...panel.querySelectorAll<HTMLButtonElement>('[data-item]')];
  const back = panel.querySelector<HTMLButtonElement>('[data-back]')!;
  const reader = panel.querySelector<HTMLElement>('[aria-live]')!;
  const state: DisplayState = { selected: null, hover: null, power: 0 };
  let language = currentLanguage();
  let lastTime = 0;
  let frame = 0;
  function refresh() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        redraw();
      });
  }

  function select(index: number | null) {
    if (!panel.hidden) cue(index === null ? 'back' : 'open');
    const previous = state.selected;
    const keyboard = document.activeElement?.matches(':focus-visible');
    state.selected = index;
    state.hover = null;
    back.hidden = index === null;
    rows.forEach((row) => (row.hidden = index !== null));
    reader.textContent =
      index === null ? '' : catalog[index].description[language];
    if (keyboard && !panel.hidden) {
      if (index !== null) back.focus();
      else rows[previous ?? 0].focus();
    }
    refresh();
  }

  function pointerAt(event: MouseEvent) {
    const rect = panel.getBoundingClientRect();
    return displayPoint(
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
    );
  }

  function hit({ x, y }: ReturnType<typeof displayPoint>) {
    if (x < 8 || x > display.width - 8) return null;
    if (state.selected !== null)
      return y >= display.back && y < display.back + display.backHeight
        ? -1
        : null;
    const row = Math.floor((y - display.firstRow) / display.rowHeight);
    return rows[row] ? row : null;
  }

  panel.addEventListener(
    'click',
    (event) => {
      if (!event.detail) return;
      const index = hit(pointerAt(event));
      if (index !== null) select(index < 0 ? null : index);
    },
    { signal },
  );

  for (const [index, button] of [...rows, back].entries()) {
    button.addEventListener(
      'click',
      (event) => {
        if (!event.detail) select(button === back ? null : index);
      },
      { signal },
    );
    button.addEventListener(
      'focus',
      () => {
        if (button.matches(':focus-visible') && state.hover !== index)
          cue('move');
        state.hover = index;
        refresh();
      },
      { signal },
    );
    button.addEventListener(
      'blur',
      () => {
        state.hover = null;
        refresh();
      },
      { signal },
    );
  }
  panel.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && state.selected !== null) select(null);
      if (
        state.selected !== null ||
        !['ArrowUp', 'ArrowDown'].includes(event.key)
      )
        return;
      event.preventDefault();
      const step = event.key === 'ArrowUp' ? -1 : 1;
      rows[((state.hover ?? 0) + rows.length + step) % rows.length].focus();
    },
    { signal },
  );
  panel.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      state.pointer = pointerAt(event);
      const hover = hit(state.pointer);
      if (hover !== null && hover !== state.hover) cue('move');
      state.hover = hover;
      refresh();
    },
    { signal },
  );
  panel.addEventListener(
    'pointerleave',
    () => {
      state.pointer = undefined;
      state.hover = null;
      refresh();
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    panel.hidden = true;
    back.hidden = true;
    rows.forEach((row) => (row.hidden = false));
  });

  return function update(seated: boolean) {
    const now = performance.now();
    if (seated === panel.hidden) {
      cue(seated ? 'on' : 'off');
      lastTime = now;
    }
    const delta = reduced.matches ? 1 : (now - lastTime) / (seated ? 410 : 300);
    lastTime = now;
    state.power = seated
      ? Math.min(1, state.power + delta)
      : Math.max(0, state.power - delta);
    if (state.power !== Number(seated)) refresh();
    if (!seated) {
      if (!panel.hidden) {
        panel.hidden = true;
        state.pointer = undefined;
      }
      if (state.power > 0) return state;
      if (state.selected !== null) select(null);
      return;
    }
    if (panel.hidden) {
      panel.hidden = false;
      if (document.activeElement?.matches('[data-desk]:focus-visible')) {
        rows[0].focus();
      }
    }
    if (language !== currentLanguage()) {
      language = currentLanguage();
      if (state.selected !== null)
        reader.textContent = catalog[state.selected].description[language];
    }
    return state;
  };
}
