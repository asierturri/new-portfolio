import { currentLanguage } from '../language';
import { tileSize, type FloorPlan } from './floorPlan';
import type { Motion } from './motion';
import { directions, directionIds, neighbor, type Screen } from './screens';

export function createOverlay(root: HTMLElement, plan: FloorPlan) {
  const nav = root.querySelector('nav')!;
  const map = root.querySelector<HTMLElement>('[data-map]');
  const cells = root.querySelectorAll<HTMLElement>('[data-cell]');
  const desk = nav.querySelector<HTMLButtonElement>('[data-desk]');
  const links = plan.activeLifts.map(({ id, center }) => ({
    center,
    id,
    link: nav.querySelector<HTMLAnchorElement>(`[data-section="${id}"]`)!,
  }));
  const flag = nav.querySelector<HTMLButtonElement>('[data-language]');
  const mute = nav.querySelector<HTMLButtonElement>('[data-mute]');
  const controls =
    flag && mute
      ? ([
          { id: 'language', button: flag, point: plan.flag },
          { id: 'mute', button: mute, point: plan.mute },
        ] as const)
      : [];
  const exits = (map ? directionIds : []).map((id) => ({
    id,
    button: root.querySelector<HTMLButtonElement>(`[data-exit="${id}"]`)!,
  }));

  function showScreen(screen: Screen) {
    root.dataset.screen = screen;
    const label = screen === 'center' ? 'Centro' : directions[screen].label;
    const english = currentLanguage() === 'en';
    map?.setAttribute(
      'aria-label',
      english ? `Current screen: ${screen}` : `Pantalla actual: ${label}`,
    );
    for (const cell of cells) {
      if (cell.dataset.cell === screen)
        cell.setAttribute('aria-current', 'location');
      else cell.removeAttribute('aria-current');
    }
    for (const { id, button } of exits) {
      const text = english
        ? `Go ${id}`
        : `Ir al ${directions[id].label.toLowerCase()}`;
      button.textContent = text;
      button.setAttribute('aria-label', text);
      button.hidden = !neighbor(screen, id);
    }
  }

  // The links and the canvas scale together inside the same stage.
  nav.style.setProperty('--tile-width', (100 * tileSize) / plan.width + '%');
  nav.style.setProperty('--tile-height', (100 * tileSize) / plan.depth + '%');

  function update(motion: Motion, muted: boolean) {
    if (root.dataset.screen !== motion.screen) showScreen(motion.screen);
    const { action } = motion;
    const crossing = action.kind === 'crossing';
    nav.hidden = motion.screen !== 'center' && !crossing;
    nav.inert = crossing;
    if (nav.hidden) return;
    const camera = motion.cameraCenter;
    if (mute) mute.hidden = false;
    mute?.setAttribute('aria-pressed', String(muted));
    for (const { button, point } of controls) {
      button.setAttribute('aria-disabled', String(motion.locked));
      button.style.setProperty(
        '--x',
        50 + (100 * (point.x - camera.x)) / plan.width + '%',
      );
      button.style.setProperty(
        '--y',
        50 + (100 * (point.z - camera.z)) / plan.depth + '%',
      );
    }
    if (desk) {
      desk.hidden = false;
      desk.style.setProperty(
        '--x',
        50 + (100 * plan.desk.x) / plan.width + '%',
      );
      desk.style.setProperty(
        '--y',
        50 + (100 * plan.desk.z) / plan.depth + '%',
      );
      desk.setAttribute('aria-pressed', String(motion.seated));
    }
    for (const { id, link, center } of links) {
      link.style.setProperty(
        '--x',
        50 + (100 * (center.x - camera.x)) / plan.width + '%',
      );
      link.style.setProperty(
        '--y',
        50 + (100 * (center.z - camera.z)) / plan.depth + '%',
      );
      link.toggleAttribute(
        'data-descending',
        'section' in action && action.section === id,
      );
    }
  }

  function reset() {
    delete root.dataset.screen;
    nav.hidden = false;
    nav.inert = false;
    nav.removeAttribute('style');
    if (mute) mute.hidden = true;
    if (desk) desk.hidden = true;
    for (const { button } of controls) {
      button.removeAttribute('aria-disabled');
      button.removeAttribute('style');
    }
    for (const { link } of links) {
      link.removeAttribute('style');
      link.removeAttribute('data-descending');
    }
  }

  return {
    desk,
    deskPoint: plan.desk,
    links,
    controls,
    exits,
    update,
    reset,
    showScreen,
  };
}
