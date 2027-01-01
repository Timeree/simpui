(() => {
  'use strict';

  const work = window.simpuiWork;
  if (!work) return;

  const root = document.documentElement;
  const surface = document.getElementById('work-touch');
  const svg = document.getElementById('work-svg');
  const fields = Array.from(document.querySelectorAll('input[data-work-field]'), input => ({
    input,
    key: input.dataset.workField,
    value: input.labels[0]?.querySelector('[data-work-value]')
  }));

  function sync(state) {
    for (const { input, key, value } of fields) {
      const number = state[key];
      input.value = number;
      if (key === 'light') {
        const degrees = Math.round(number * 3.6);
        input.setAttribute('aria-valuetext', `${degrees} 度`);
        if (value) value.textContent = `${degrees}°`;
      } else if (value) value.textContent = number;
    }
  }

  for (const { input, key } of fields) {
    input.addEventListener('input', () => work.set({ [key]: input.valueAsNumber }));
  }
  document.addEventListener('simpui:work', event => sync(event.detail));
  sync(work.get());
  for (const group of document.querySelectorAll('[data-work-tools]')) group.hidden = false;

  if (!surface) return;

  const gestureFields = { pull: ['x', 'y'], print: ['density', 'offset'], light: ['light'] };
  const clamp = value => Math.min(100, Math.max(0, value));
  let active;
  let frame = 0;
  let next;

  function currentPhase() {
    return root.dataset.phase || 'pull';
  }

  function mappedPoint(point) {
    const view = svg?.viewBox.baseVal;
    const matrix = svg?.getScreenCTM();
    if (matrix && view?.width && view.height) {
      const p = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse());
      return [(p.x - view.x) / view.width, (p.y - view.y) / view.height];
    }
    const rect = surface.getBoundingClientRect();
    return [(point.x - rect.left) / rect.width, (point.y - rect.top) / rect.height];
  }

  function apply(point) {
    if (!active || active.phase !== currentPhase()) return;
    const [x, y] = mappedPoint(point);
    switch (active.phase) {
      case 'pull': {
        // Invert the registration point projection in art.js so its crosshair follows the pointer.
        const localX = (x * 960 - 480) / 460;
        const localY = (y * 720 - 358) / 326;
        work.set({ x: clamp(54 + (localX - .03) * 50 / .66), y: clamp(46 + (localY + .10) * 50 / .61) });
        break;
      }
      case 'print': work.set({ density: clamp(x * 100), offset: clamp(y * 100) }); break;
      case 'light': {
        const dx = (x - .5) * 960;
        const dy = (y - .5) * 720;
        if (Math.hypot(dx, dy) > 42) {
          const angle = Math.atan2(dx, -dy) / (2 * Math.PI);
          work.set({ light: ((angle + 1) % 1) * 100 });
        }
        break;
      }
    }
  }

  function queued(point) {
    next = point;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      apply(next);
    });
  }

  function stop(restore = false) {
    if (!active) return;
    cancelAnimationFrame(frame);
    frame = 0;
    const { id, before } = active;
    active = undefined;
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    if (restore) work.set(before);
  }

  const pointFrom = event => ({ x: event.clientX, y: event.clientY });

  surface.addEventListener('pointerdown', event => {
    const phase = currentPhase();
    const keys = gestureFields[phase];
    if (!keys || active || !event.isPrimary || event.button !== 0) return;
    const start = pointFrom(event);
    const state = work.get();
    const before = Object.fromEntries(keys.map(key => [key, state[key]]));
    active = { phase, start, before, id: event.pointerId, moved: event.pointerType !== 'touch' };
    surface.setPointerCapture(event.pointerId);
    if (active.moved) apply(start);
  });

  surface.addEventListener('pointermove', event => {
    if (active?.id !== event.pointerId) return;
    const point = pointFrom(event);
    if (!active.moved) {
      const dx = Math.abs(point.x - active.start.x);
      const dy = Math.abs(point.y - active.start.y);
      if (dx < 7 || dx < dy) return;
      active.moved = true;
    }
    queued(point);
  });

  surface.addEventListener('pointerup', event => {
    if (active?.id !== event.pointerId) return;
    const point = pointFrom(event);
    if (active.moved || Math.hypot(point.x - active.start.x, point.y - active.start.y) < 9) apply(point);
    stop();
  });

  for (const type of ['pointercancel', 'lostpointercapture']) {
    surface.addEventListener(type, event => { if (active?.id === event.pointerId) stop(); });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) stop(true);
  });

  function setGesture() {
    const phase = currentPhase();
    if (active?.phase !== phase) stop();
    surface.dataset.workGesture = phase;
  }

  document.addEventListener('simpui:phase', setGesture);
  setGesture();
  surface.hidden = false;
})();
