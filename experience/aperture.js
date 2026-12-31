(() => {
  const scene = document.getElementById('scene-aperture');
  if (!scene) return;

  const root = document.documentElement;
  const plate = scene.querySelector('.aperture-window');
  const slider = scene.querySelector('.aperture-slider');
  const phase = document.getElementById('aperture-phase');
  const width = document.getElementById('aperture-width');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  let frame = 0;
  let previousPhase = -1;
  let previousWidth = -1;
  let previousSeparation = -1;
  let traced = false;

  function renderPhase() {
    frame = 0;
    const bounds = plate.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (viewport - bounds.top) / (viewport + bounds.height)));
    const level = Math.round(progress * 100);
    if (level !== previousPhase) {
      phase.textContent = String(level).padStart(2, '0');
      previousPhase = level;
    }

    const reduced = root.dataset.motion === 'off' || (root.dataset.motion !== 'on' && preference.matches);
    const separation = reduced ? .53 : progress;
    if (separation === previousSeparation) return;
    previousSeparation = separation;
    scene.style.setProperty('--aperture-mid-offset', `${(-8 - separation * 56).toFixed(2)}px`);
    scene.style.setProperty('--aperture-top-offset', `${(-16 - separation * 113).toFixed(2)}px`);
  }

  function schedule() {
    if (!visible || document.hidden || frame) return;
    frame = requestAnimationFrame(renderPhase);
  }

  function updateWidth() {
    const value = slider.valueAsNumber;
    const changed = previousWidth !== -1 && previousWidth !== value;
    previousWidth = value;
    const text = `${value}%`;
    scene.style.setProperty('--aperture-inset', `${(100 - value) / 2}%`);
    scene.toggleAttribute('data-aperture-closed', value === 0);
    scene.toggleAttribute('data-aperture-narrow', value < 16);
    slider.setAttribute('aria-valuetext', text);
    width.textContent = text;
    return changed;
  }

  updateWidth();
  slider.addEventListener('input', event => {
    if (updateWidth() && event.isTrusted && !traced) {
      traced = true;
      document.dispatchEvent(new CustomEvent('simpui:trace', { detail: { id: 'aperture' } }));
    }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      schedule();
    }, { rootMargin: '24px 0px' }).observe(plate);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', () => {
    updateWidth();
    schedule();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    schedule();
  });
  document.addEventListener('simpui:motion', schedule);
  preference.addEventListener('change', schedule);
  schedule();
})();
