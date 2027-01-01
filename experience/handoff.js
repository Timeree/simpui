(() => {
  if (!('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const strips = document.querySelectorAll('.handoff');
  const visible = new Set();
  let frame = 0;

  function update() {
    frame = 0;
    if (root.dataset.motion === 'off' || document.hidden) return;
    const readings = Array.from(visible, (strip) => {
      const phase = Math.max(0, Math.min(1, (innerHeight * .85 - strip.getBoundingClientRect().top) / (innerHeight * .6)));
      return [strip, phase * phase * (3 - 2 * phase)];
    });
    for (const [strip, phase] of readings) {
      strip.style.setProperty('--handoff', phase.toFixed(3));
      strip.classList.add('handoff-sampling');
    }
  }

  function schedule() {
    if (visible.size && !frame && root.dataset.motion !== 'off' && !document.hidden) frame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else {
        visible.delete(target);
        target.classList.remove('handoff-sampling');
      }
    }
    schedule();
  });
  strips.forEach((strip) => observer.observe(strip));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('simpui:motion', schedule);
})();
