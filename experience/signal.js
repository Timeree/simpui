(() => {
  const scene = document.querySelector('#scene-signal');
  if (!scene) return;
  const find = selector => scene.querySelector(selector);
  const dial = find('.sig-dial');
  const stage = dial.parentElement;
  const rotor = find('.sig-rotor');
  const arc = find('.sig-arc[pathLength]');
  const wave = find('.sig-wave');
  const echo = find('.sig-echo');
  const meter = find('.sig-meter-fill');
  const readout = find('.sig-readout-live');
  const value = find('.sig-value');
  const status = find('.sig-status');
  const steps = [...scene.querySelectorAll('[data-sig-step]')];
  const clamp = num => Math.min(100, Math.max(0, Math.round(num)));
  let rendered;
  let drag;
  let traced = false;

  function tracePath(amount, phase = 0) {
    return Array.from({length: 111}, (_, i) => {
      const t = i / 110;
      const envelope = Math.sin(Math.PI * t) ** 1.6 * (amount / 100) * 143;
      const carrier = Math.sin(t * Math.PI * (5 + amount * .085) + phase);
      const sample = 274 - envelope * (.87 * carrier + .13 * Math.sin(t * Math.PI * 4));
      return `${i ? 'L' : 'M'}${(74 + t * 414).toFixed(1)} ${sample.toFixed(1)}`;
    }).join('');
  }

  function render(manual = false, fromButton = false) {
    const amount = dial.valueAsNumber;
    if (amount === rendered) return;
    rendered = amount;
    const text = `${amount}%`;
    dial.setAttribute('aria-valuetext', text);
    rotor.setAttribute('transform', `rotate(${amount * 2.7 - 135} 615 306)`);
    arc.setAttribute('stroke-dasharray', `${amount} 100`);
    meter.setAttribute('width', amount === 0 ? 0 : 1 + 1.12 * amount);
    wave.setAttribute('d', tracePath(amount));
    echo.setAttribute('d', tracePath(amount, .68));
    readout.textContent = value.textContent = text;
    for (const button of steps) button.setAttribute('aria-disabled', clamp(amount + Number(button.dataset.sigStep)) === amount);
    if (fromButton) status.textContent = `信号幅度 ${text}`;
    if (manual && !traced) {
      traced = true;
      document.dispatchEvent(new CustomEvent('simpui:trace', {detail: {id: 'signal'}}));
    }
  }

  function set(amount, fromButton = false) {
    dial.valueAsNumber = clamp(amount);
    render(true, fromButton);
  }

  const angleAt = (event, x, y) => Math.atan2(event.clientX - x, y - event.clientY) * 180 / Math.PI;

  dial.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    dial.focus({preventScroll: true});
    dial.setPointerCapture(event.pointerId);
    const box = dial.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const linear = Math.hypot(event.clientX - x, event.clientY - y) < box.width * .2;
    drag = {id: event.pointerId, x, y, linear, start: event.clientX, amount: rendered, angle: angleAt(event, x, y)};
  });
  dial.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.linear) {
      set(drag.amount + (event.clientX - drag.start) * .8);
    } else if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) {
      const angle = angleAt(event, drag.x, drag.y);
      const delta = (angle - drag.angle + 540) % 360 - 180;
      drag.amount = Math.max(0, Math.min(100, drag.amount + delta / 2.7));
      drag.angle = angle;
      set(drag.amount);
    }
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    dial.addEventListener(name, event => { if (drag?.id === event.pointerId) drag = null; });
  }
  for (const name of ['touchstart', 'touchmove']) {
    dial.addEventListener(name, event => { if (drag && event.cancelable) event.preventDefault(); }, {passive: false});
  }
  dial.addEventListener('input', () => render(true));
  dial.addEventListener('focus', () => stage.classList.add('sig-dial-focused'));
  dial.addEventListener('blur', () => stage.classList.remove('sig-dial-focused'));
  dial.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const increase = event.key === '+' || (event.key === '=' && event.shiftKey);
    const decrease = event.key === '-' || event.key === '−';
    if (!increase && !decrease) return;
    event.preventDefault();
    set(dial.valueAsNumber + (increase ? 5 : -5));
  });
  for (const button of steps) {
    button.addEventListener('click', () => set(dial.valueAsNumber + Number(button.dataset.sigStep), true));
  }

  render();
  for (const selector of ['.sig-dial', '.sig-hint', '.sig-controls']) find(selector).hidden = false;
  find('.sig-static').hidden = true;
})();
