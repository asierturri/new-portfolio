import { bindTerminal } from '../projects/terminal';
import { destinations, menuHref } from '../navigation';
import { toggleLanguage, applyLanguage, currentLanguage } from '../language';
import { createTileSound } from './tileSound';
import { bindControls } from './controls';
import { trackCursor } from './cursor';
import { readingSpot } from './sign';
import {
  createFloorPlan,
  isSectionRoom,
  type RoomId,
  type SectionRoom,
  type SectionId,
  type Point,
} from './floorPlan';
import { Motion, type Destination } from './motion';
import { createOverlay } from './overlay';
import { createView } from './scene';

export function mountLobby(root: HTMLElement, canvas: HTMLCanvasElement) {
  let stop: (() => void) | undefined;
  const sound = createTileSound();
  const initial = root.dataset.room ?? '';
  let room: RoomId = isSectionRoom(initial) ? initial : 'lobby';

  // Swap only the room content so the audio context survives the trip.
  function template(id: RoomId) {
    return document.querySelector<HTMLTemplateElement>(
      '[data-template="' + id + '"]',
    )!.content;
  }

  function travel(section: SectionId) {
    stop?.();
    stop = undefined;
    const source = room;
    const outgoing = template(source);
    for (const child of Array.from(root.childNodes)) {
      if (child !== canvas) outgoing.append(child);
    }
    room = section === 'menu' ? 'lobby' : section;
    root.append(template(room));
    root.dataset.room = room;
    history.pushState(
      null,
      '',
      section === 'menu' && source !== 'lobby'
        ? menuHref(source)
        : destinations[section].href,
    );
    document.title = 'Portfolio';
    applyLanguage(currentLanguage());
    sound.syncVisibility();
    const arrival = room === 'lobby' ? source : room;
    if (arrival !== 'lobby') start(arrival);
  }

  function start(arriving?: SectionRoom) {
    if (stop) return;
    try {
      stop = startLobby(root, canvas, sound, travel, room, arriving);
    } catch (error) {
      sound.dispose();
      console.warn('3D lobby unavailable. Using HTML navigation.', error);
    }
  }

  function unmount() {
    sound.dispose();
    stop?.();
    stop = undefined;
  }

  window.addEventListener('popstate', () => location.reload());
  window.addEventListener('pagehide', unmount);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) start();
  });
  canvas.addEventListener('webglcontextlost', unmount);
  start();
}

function startLobby(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  sound: ReturnType<typeof createTileSound>,
  travel: (section: SectionId) => void,
  room: RoomId,
  arriving?: SectionRoom,
) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const plan = createFloorPlan(room);
  const overlay = createOverlay(root, plan);
  const dialog = root.querySelector('dialog');
  const view = createView(canvas, plan, dialog);
  const events = new AbortController();
  const { signal } = events;
  const motion = new Motion(plan);
  const origin = location.hash.slice(1);
  if (room === 'lobby' && isSectionRoom(origin)) {
    motion.moveInstantly(plan.lifts[origin].center);
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search,
    );
  }
  if (arriving && !reducedMotion.matches) motion.startArrival(arriving);
  let frame = 0;
  let lastTime = 0;

  const panel = root.querySelector<HTMLElement>('[data-terminal]');
  const terminal = panel
    ? bindTerminal(panel, signal, draw, sound.cue, reducedMotion)
    : undefined;

  const sign = root.querySelector<HTMLButtonElement>('[data-sign]');
  let reading = false;
  function readOnArrival() {
    if (!reading || motion.action.kind !== 'idle') return;
    reading = false;
    motion.heading = Math.PI;
    highlight = undefined;
    dialog?.showModal();
  }

  let highlight: Point | undefined;
  const pointer = trackCursor(root, signal, () => {
    if (!frame && !document.hidden) draw();
  });

  function draw() {
    root.style.opacity = String(motion.roomOpacity);
    overlay.update(motion, sound.muted);
    if (motion.locked) highlight = undefined;
    const time = reducedMotion.matches ? 0 : (performance.now() / 1000) * 1.25;
    return view.draw(
      motion,
      time,
      sound.muted,
      highlight,
      terminal?.(motion.seated),
      panel?.matches(':hover') && !panel.hidden ? undefined : pointer(),
    );
  }

  function preview(destination?: Destination) {
    if (motion.locked) return;
    const target =
      destination === undefined ? undefined : motion.targetFor(destination);
    if (highlight?.x === target?.x && highlight?.z === target?.z) return;
    highlight = target;
    if (!frame) draw();
  }

  // Idle breathing and lighting share a slower clock when the walk loop stops.
  let idleTimer: number | undefined;
  function refreshIdle() {
    window.clearInterval(idleTimer);
    if (document.hidden) return;
    draw();
    if (reducedMotion.matches) return;
    idleTimer = window.setInterval(() => {
      if (!frame) draw();
    }, 64);
  }

  function animate(now: number) {
    if (document.hidden) {
      frame = requestAnimationFrame(animate);
      return;
    }
    const seconds = Math.max(0, Math.min((now - lastTime) / 1000, 0.06));
    lastTime = now;
    const before = motion.switchProgress;
    motion.update(seconds);
    sound.update(motion);
    if (
      motion.action.kind === 'switching' &&
      motion.action.control === 'language' &&
      before < 0.5 &&
      motion.switchProgress >= 0.5
    )
      toggleLanguage();
    readOnArrival();
    const pressing = draw();
    if (motion.action.kind === 'finished') {
      travel(motion.action.section);
    } else if (motion.action.kind !== 'idle' || pressing) {
      frame = requestAnimationFrame(animate);
    } else {
      frame = 0;
    }
  }

  function requestWalk(destination: Destination) {
    if (motion.locked) return;
    const tile = motion.targetFor(destination);
    if (!tile) return;
    reading = destination === readingSpot;
    sound.play(tile);
    if (reducedMotion.matches) {
      if (typeof destination === 'string') {
        window.location.assign(
          destination === 'menu' && room !== 'lobby'
            ? menuHref(room)
            : destinations[destination].href,
        );
      } else {
        highlight = undefined;
        motion.moveInstantly(destination);
        readOnArrival();
        draw();
      }
      return;
    }
    const target = motion.walk(destination);
    if (!target) return;
    view.press(target);
    startAnimation();
  }

  function startAnimation() {
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function stop() {
    window.clearInterval(idleTimer);
    cancelAnimationFrame(frame);
    events.abort();
    root.removeAttribute('data-ready');
    root.style.removeProperty('opacity');
    if (sign) sign.hidden = true;
    dialog?.close();
    overlay.reset();
    view.dispose();
  }

  try {
    draw();
    root.toggleAttribute('data-ready', true);
    if (motion.action.kind === 'arriving') startAnimation();
    window.addEventListener('resize', () => preview(), { signal });
    refreshIdle();
    document.addEventListener('visibilitychange', refreshIdle, { signal });
    document.addEventListener('visibilitychange', sound.syncVisibility, {
      signal,
    });
    reducedMotion.addEventListener('change', refreshIdle, { signal });
    document.addEventListener(
      'portfolio-language',
      () => {
        overlay.showScreen(motion.screen);
        draw();
      },
      { signal },
    );
    for (const { id, button, point } of overlay.controls) {
      button.addEventListener(
        'click',
        () => {
          if (motion.locked) return;
          if (id === 'mute') sound.toggleMute();
          sound.play(point);
          if (reducedMotion.matches) {
            if (id === 'language') toggleLanguage();
            draw();
            return;
          }
          motion.startSwitch(id);
          overlay.update(motion, sound.muted);
          startAnimation();
        },
        { signal },
      );
    }
    if (sign) {
      sign.hidden = false;
      sign.addEventListener('click', () => requestWalk(readingSpot), {
        signal,
      });
      dialog?.addEventListener('close', draw, { signal });
    }
    bindControls({
      canvas,
      overlay,
      signal,
      motion,
      preview,
      requestWalk,
      pick: view.pick,
    });
  } catch (error) {
    stop();
    throw error;
  }

  return stop;
}
