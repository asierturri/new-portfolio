import { bindTerminal } from '../projects/terminal';
import { destinations } from '../navigation';
import { toggleLanguage } from '../language';
import { createTileSound } from './tileSound';
import { bindControls } from './controls';
import { createFloorPlan, type Point } from './floorPlan';
import { Motion, type Destination } from './motion';
import { createOverlay } from './overlay';
import { createView } from './scene';

export function mountLobby(root: HTMLElement, canvas: HTMLCanvasElement) {
  let stop: (() => void) | undefined;
  function start() {
    if (stop) return;
    try {
      stop = startLobby(root, canvas);
    } catch (error) {
      console.warn('3D lobby unavailable. Using HTML navigation.', error);
    }
  }

  function unmount() {
    stop?.();
    stop = undefined;
  }

  window.addEventListener('pagehide', unmount);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) start();
  });
  canvas.addEventListener('webglcontextlost', unmount);
  start();
}

function startLobby(root: HTMLElement, canvas: HTMLCanvasElement) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const plan = createFloorPlan(
    root.hasAttribute('data-projects') ? 'projects' : 'lobby',
  );
  const overlay = createOverlay(root, plan);
  const view = createView(canvas, plan);
  const events = new AbortController();
  const { signal } = events;
  const motion = new Motion(plan);
  if (plan.room === 'lobby' && location.hash === '#projects') {
    motion.moveInstantly(plan.lifts.projects.center);
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search,
    );
  }
  if (
    document.documentElement.hasAttribute('data-lift-entry') &&
    !reducedMotion.matches
  ) {
    motion.startArrival();
  }
  document.documentElement.removeAttribute('data-lift-entry');
  const sound = createTileSound();
  let frame = 0;
  let lastTime = 0;

  const panel = root.querySelector<HTMLElement>('[data-terminal]');
  const terminal = panel ? bindTerminal(panel, signal, draw) : undefined;

  let highlight: Point | undefined;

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
    const marking = draw();
    if (motion.action.kind === 'finished') {
      const section = motion.action.section;
      if (section === 'projects' || section === 'menu') {
        try {
          sessionStorage.setItem(
            'lift-entry',
            new URL(
              destinations[section].href,
              location.origin,
            ).pathname.replace(/\/$/, '') || '/',
          );
        } catch {
          // A blocked storage API must not prevent navigation.
        }
      }
      window.location.assign(destinations[section].href);
    } else if (motion.action.kind !== 'idle' || marking) {
      frame = requestAnimationFrame(animate);
    } else {
      frame = 0;
    }
  }

  function requestWalk(destination: Destination) {
    if (motion.locked) return;
    const tile = motion.targetFor(destination);
    if (!tile) return;
    sound.play(tile);
    if (reducedMotion.matches) {
      if (typeof destination === 'string') {
        window.location.assign(destinations[destination].href);
      } else {
        highlight = undefined;
        motion.moveInstantly(destination);
        draw();
      }
      return;
    }
    const target = motion.walk(destination);
    if (!target) return;
    view.mark(target);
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
    overlay.reset();
    view.dispose();
    sound.dispose();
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
