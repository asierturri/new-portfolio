import { currentLanguage } from '../language';
import { catalog } from './catalog';
import { display } from './displayLayout';
import type { DisplayState } from './display';

// Native buttons mirror the interactive regions of the Three.js texture.
export function bindTerminal(
  panel: HTMLElement,
  signal: AbortSignal,
  redraw: () => void,
) {
  const rows = [...panel.querySelectorAll<HTMLButtonElement>('[data-item]')];
  const back = panel.querySelector<HTMLButtonElement>('[data-back]')!;
  const reader = panel.querySelector<HTMLElement>('[aria-live]')!;
  const state: DisplayState = { selected: null, hover: null };
  let language = currentLanguage();
  let frame = 0;
  function refresh() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        redraw();
      });
  }

  function select(index: number | null) {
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

  for (const [index, button] of [...rows, back].entries()) {
    button.addEventListener(
      'click',
      () => select(button === back ? null : index),
      { signal },
    );
    button.addEventListener(
      'focus',
      () => {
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
      const rect = panel.getBoundingClientRect();
      state.pointer = {
        x: Math.floor(
          ((event.clientX - rect.left) * display.width) / rect.width,
        ),
        y: Math.floor(
          ((event.clientY - rect.top) * display.height) / rect.height,
        ),
      };
      const button =
        event.target instanceof Element ? event.target.closest('button') : null;
      state.hover = button ? rows.indexOf(button) : null;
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
    if (!seated) {
      if (!panel.hidden) {
        panel.hidden = true;
        state.pointer = undefined;
        select(null);
      }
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
