(() => {
  const root = document.querySelector('#scene-mechanism');
  if (!root) return;
  const object = root.querySelector('.mech-object');
  const blocks = [...root.querySelectorAll('.mech-block')];
  const status = root.querySelector('.mech-status');
  const spread = root.querySelector('[data-mech-spread]');
  const panel = root.querySelector('.mech-console');
  const rest = [-25, 0, 25];
  const open = [-38, 0, 38];
  const closed = [-18, 0, 18];
  let positions = [...rest];
  let turn = 0;
  let drag = null;
  let traced = false;
  let selected = -1;

  const stepper = document.createElement('div');
  stepper.className = 'mech-stepper';
  stepper.hidden = true;
  const stepButtons = [-1, 1].map(direction => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mech-button';
    button.textContent = direction < 0 ? '←' : '→';
    button.addEventListener('click', () => nudge(selected, direction));
    stepper.append(button);
    return button;
  });
  panel?.insertBefore(stepper, panel.querySelector('.mech-controls'));

  const probes = [0, 50, 100].map(left => {
    const probe = document.createElement('i');
    probe.className = 'mech-probe';
    probe.style.left = `${left}%`;
    probe.setAttribute('aria-hidden', 'true');
    object.append(probe);
    return probe;
  });
  const vector = () => {
    const [a, b, c] = probes.map(probe => probe.getBoundingClientRect());
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const norm = dx * dx + dy * dy;
    const project = point => ((point.x - a.x) * dx + (point.y - a.y) * dy) / norm;
    // The midpoint calibrates perspective so the grab stays on the rail at either end.
    const mid = project(b);
    const ratio = mid / (1 - mid);
    return event => {
      const t = project({ x: event.clientX, y: event.clientY });
      return 100 * t / (ratio + (1 - ratio) * t);
    };
  };
  const trace = () => {
    if (traced) return;
    traced = true;
    document.dispatchEvent(new CustomEvent('simpui:trace', { detail: { id: 'mechanism' } }));
  };
  const report = (message, active = true) => {
    status.textContent = message;
    status.toggleAttribute('data-active', active);
  };
  const format = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%`;
  const reportPart = i => report(`${blocks[i].dataset.part} · ${format(Math.round(positions[i] - rest[i]))}`);
  const paint = () => {
    blocks.forEach((block, i) => block.style.setProperty('--mech-x', `${positions[i]}%`));
    if (spread) spread.textContent = positions.every((x, i) => x === open[i]) ? '合拢' : '拉开';
  };
  const locate = (i, x) => {
    const low = i === 0 ? -39 : positions[i - 1] + 18;
    const high = i === blocks.length - 1 ? 39 : positions[i + 1] - 18;
    const next = Math.max(low, Math.min(high, x));
    if (next === positions[i]) return false;
    positions[i] = next;
    paint();
    return true;
  };
  function nudge(i, direction) {
    if (i < 0 || drag) return;
    if (locate(i, positions[i] + direction * 3)) {
      reportPart(i);
      trace();
    }
  }
  const select = i => {
    selected = i;
    blocks.forEach((block, index) => block.setAttribute('aria-pressed', String(index === i)));
    stepper.hidden = i < 0;
    if (i < 0) return;
    stepButtons.forEach((button, index) => {
      button.setAttribute('aria-label', `${button.textContent} 移动模块 ${blocks[i].dataset.part}${index ? '向右' : '向左'}`);
    });
    reportPart(i);
  };
  root.querySelector('[data-mech-turn]').addEventListener('click', () => {
    if (drag) return;
    turn = (turn + 1) % 3;
    root.dataset.turn = turn;
    report(['视角 · 01', '视角 · 02', '视角 · 03'][turn]);
    trace();
  });
  root.querySelector('[data-mech-reset]').addEventListener('click', () => {
    if (drag) return;
    positions = [...rest];
    turn = 0;
    root.dataset.turn = turn;
    paint();
    select(-1);
    report('基准位', false);
  });
  spread?.addEventListener('click', () => {
    if (drag) return;
    const isOpen = positions.every((x, i) => x === open[i]);
    positions = [...(isOpen ? closed : open)];
    paint();
    report(isOpen ? '已合拢' : '已拉开');
    trace();
  });

  blocks.forEach((block, i) => {
    let wasDragged = false;
    block.removeAttribute('aria-label');
    block.setAttribute('aria-pressed', 'false');
    block.disabled = false;
    block.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const map = vector();
      drag = { id: event.pointerId, start: map(event), value: positions[i], map };
      wasDragged = false;
      block.setPointerCapture(event.pointerId);
      block.classList.add('is-dragging');
    });
    block.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const delta = drag.map(event) - drag.start;
      if (!wasDragged && Math.abs(delta) < .6) return;
      wasDragged = true;
      if (locate(i, drag.value + delta)) reportPart(i);
    });
    const end = event => {
      if (drag?.id !== event.pointerId) return;
      if (positions[i] !== drag.value) trace();
      drag = null;
      block.classList.remove('is-dragging');
    };
    block.addEventListener('pointerup', end);
    block.addEventListener('pointercancel', end);
    block.addEventListener('lostpointercapture', end);
    block.addEventListener('keydown', event => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction || drag) return;
      event.preventDefault();
      nudge(i, direction);
    });
    block.addEventListener('click', event => {
      if (!drag && (event.detail === 0 || !wasDragged)) select(i === selected ? -1 : i);
    });
  });
  root.classList.add('mech-live');
})();
