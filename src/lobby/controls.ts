import type { Point } from './floorPlan';
import type { Destination, Motion } from './motion';
import type { createOverlay } from './overlay';

interface Controls {
  canvas: HTMLCanvasElement;
  overlay: ReturnType<typeof createOverlay>;
  signal: AbortSignal;
  motion: Motion;
  pick(event: MouseEvent): Point | null;
  preview(destination?: Destination): void;
  requestWalk(destination: Destination): void;
}

function isPlainClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.shiftKey
  );
}

export function bindControls(controls: Controls) {
  const { canvas, overlay, signal, motion, pick, preview, requestWalk } =
    controls;

  function floorTarget(event: MouseEvent) {
    const point = pick(event);
    return point ? motion.floorDestination(point) : undefined;
  }

  canvas.addEventListener(
    'click',
    (event) => {
      const destination = floorTarget(event);
      if (destination) requestWalk(destination);
    },
    { signal },
  );
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'touch') preview(floorTarget(event));
    },
    { signal },
  );
  canvas.addEventListener('pointerleave', () => preview(), { signal });

  function bindPreview(element: HTMLElement, destination: () => Destination) {
    element.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'touch') preview(destination());
      },
      { signal },
    );
    element.addEventListener(
      'focus',
      () => {
        if (element.matches(':focus-visible')) preview(destination());
      },
      { signal },
    );
    element.addEventListener('pointerleave', () => preview(), { signal });
    element.addEventListener(
      'blur',
      () => {
        if (!element.matches(':hover')) preview();
      },
      { signal },
    );
  }

  if (overlay.desk) {
    bindPreview(overlay.desk, () => overlay.deskPoint);
    overlay.desk.addEventListener(
      'click',
      () => {
        if (!motion.seated) requestWalk(overlay.deskPoint);
      },
      { signal },
    );
  }

  for (const { button, point } of overlay.controls) {
    bindPreview(button, () => point);
  }

  for (const { id, link } of overlay.links) {
    bindPreview(link, () => id);
    link.addEventListener(
      'click',
      (event) => {
        // Preserve native links for alternate tabs.
        if (!isPlainClick(event)) return;
        if (motion.locked) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        requestWalk(id);
      },
      { signal },
    );
  }

  for (const { id, button } of overlay.exits) {
    const destination = () => ({ exit: id, point: motion.cameraCenter });
    bindPreview(button, destination);
    button.addEventListener('click', () => requestWalk(destination()), {
      signal,
    });
  }
}
