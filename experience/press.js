(() => {
  const scene = document.querySelector('#scene-press');
  if (!scene) return;
  const sheet = scene.querySelector('.press-sheet');
  const reset = scene.querySelector('.press-reset');
  const keys = new Map([['ArrowLeft', [-.1, 0]], ['ArrowRight', [.1, 0]], ['ArrowUp', [0, -.1]], ['ArrowDown', [0, .1]]]);
  const clamp = (n) => Math.min(1, Math.max(0, n));
  let x = .5;
  let y = .5;
  let pointer = null;
  let start = null;
  let traced = false;

  const set = (nextX, nextY) => {
    nextX = clamp(nextX);
    nextY = clamp(nextY);
    if (nextX === x && nextY === y) return;
    x = nextX;
    y = nextY;
    const drift = (y - .5) * 2;
    sheet.style.setProperty('--press-width', (1 + (x - .5) * (x < .5 ? .58 : .24)).toFixed(3));
    sheet.style.setProperty('--press-tilt', `${(drift * 8).toFixed(2)}deg`);
    sheet.style.setProperty('--press-baseline', `${(drift * 8).toFixed(2)}px`);
    scene.dataset.active = 'true';
    if (!traced) {
      traced = true;
      document.dispatchEvent(new CustomEvent('simpui:trace', { detail: { id: 'press' } }));
    }
  };

  const follow = (event) => {
    const box = sheet.getBoundingClientRect();
    set((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  };
  sheet.addEventListener('pointerdown', (event) => {
    if (pointer !== null || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    sheet.setPointerCapture(pointer);
    if (event.pointerType === 'touch') {
      start = [event.clientX, event.clientY];
    } else {
      sheet.setAttribute('data-press-drag', '');
      follow(event);
    }
  });
  sheet.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer) return;
    if (start) {
      const dx = Math.abs(event.clientX - start[0]);
      const dy = Math.abs(event.clientY - start[1]);
      if (dx < 6 || dx <= dy) return;
      start = null;
    }
    sheet.setAttribute('data-press-drag', '');
    follow(event);
  });
  sheet.addEventListener('pointerup', (event) => {
    if (event.pointerId !== pointer) return;
    if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) < 6) follow(event);
  });
  sheet.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    start = null;
    sheet.removeAttribute('data-press-drag');
  });
  sheet.addEventListener('keydown', (event) => {
    const step = keys.get(event.key);
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    set(x + step[0], y + step[1]);
  });
  reset.addEventListener('click', () => {
    x = y = .5;
    delete scene.dataset.active;
    for (const property of ['--press-width', '--press-tilt', '--press-baseline']) sheet.style.removeProperty(property);
  });
  sheet.tabIndex = 0;
  if (document.getElementById('press-instruction')) sheet.setAttribute('aria-describedby', 'press-instruction');
  scene.classList.add('press-ready');
})();
