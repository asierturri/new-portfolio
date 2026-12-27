import { Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import { elevation, type Point } from './floorPlan';

export function createCursor() {
  const diamond = new Mesh(
    new RingGeometry(0.095, 0.19, 4),
    new MeshBasicMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  diamond.renderOrder = 100;
  diamond.rotation.x = -elevation;

  function update(point?: Point | null) {
    diamond.visible = !!point;
    if (point) diamond.position.set(point.x, 0, point.z);
  }

  return { root: diamond, update };
}

export function trackCursor(
  root: HTMLElement,
  signal: AbortSignal,
  refresh: () => void,
) {
  let pointer: PointerEvent | undefined;
  let pending = 0;

  function move(event?: PointerEvent) {
    pointer = event?.pointerType === 'touch' ? undefined : event;
    root.toggleAttribute('data-cursor', !!pointer);
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      refresh();
    });
  }

  root.addEventListener('pointermove', move, { signal });
  root.addEventListener('pointerenter', move, { signal });
  root.addEventListener('pointerleave', () => move(), { signal });
  root.addEventListener('pointercancel', () => move(), { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(pending);
    root.removeAttribute('data-cursor');
  });
  return () => pointer;
}
