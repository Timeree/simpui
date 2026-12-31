(() => {
  const scene = document.querySelector('#scene-spectrum');
  if (!scene) return;

  const buttons = [...scene.querySelectorAll('.spectrum-option')];
  const readout = scene.querySelector('.spectrum-readout strong');
  const specimen = scene.querySelector('.spectrum-signal span');
  const output = scene.querySelector('.spectrum-axis');
  const settings = window.simpuiSettings;
  let state;
  let inView = !('IntersectionObserver' in window);

  function updatePlayback() {
    scene.toggleAttribute('data-spectrum-running', inView && !document.hidden);
  }

  function render(next) {
    if (!next) return;
    state = next;
    const surface = state.spectrum === 'paper' ? '纸面' : '石墨';
    const playback = state.reduced ? '静止' : '流动';
    scene.dataset.spectrumMotion = state.reduced ? 'off' : 'on';
    buttons.forEach((button) => {
      const selected = button.dataset.spectrumValue === state.spectrum || button.dataset.motionValue === state.motion;
      button.setAttribute('aria-pressed', String(selected));
    });
    specimen.textContent = surface;
    output.textContent = `扫描线 / ${playback}`;
    const text = `${surface} · ${state.motion === 'system' ? `系统 / ${playback}` : playback}`;
    if (readout.textContent !== text) readout.textContent = text;
  }

  document.addEventListener('simpui:settings', (event) => render(event.detail));
  render(settings?.());

  buttons.forEach((button) => button.addEventListener('click', () => {
    const { spectrumValue, motionValue } = button.dataset;
    const key = spectrumValue ? 'spectrum' : 'motion';
    const requested = spectrumValue || motionValue;
    const before = state?.[key];
    if (before === requested) return;
    if (spectrumValue) window.simpuiSetSpectrum?.(requested);
    else window.simpuiSetMotion?.(requested);
    if (state?.[key] === requested) {
      document.dispatchEvent(new CustomEvent('simpui:trace', { detail: { id: 'spectrum' } }));
    }
  }));

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(scene.querySelector('.spectrum-stage'));
  }
  document.addEventListener('visibilitychange', updatePlayback);
  updatePlayback();
})();
