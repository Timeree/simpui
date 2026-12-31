(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = ['signal', 'aperture', 'mechanism', 'press', 'spectrum'];
  const key = 'simpui-experience-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  let spectrum = saved.spectrum === 'paper' ? 'paper' : 'graphite';
  let motion = ['on', 'off'].includes(saved.motion) ? saved.motion : 'system';
  const traced = new Set(Array.isArray(saved.traces) ? saved.traces.filter((id) => allowed.includes(id)) : []);
  const traces = () => allowed.filter((id) => traced.has(id));
  const settings = () => ({ spectrum, motion, reduced: motion === 'off' || (motion === 'system' && preference.matches) });

  function save() {
    try { localStorage.setItem(key, JSON.stringify({ spectrum, motion, traces: traces() })); } catch {}
  }

  function announce(name, detail) {
    document.dispatchEvent(new CustomEvent(`simpui:${name}`, { detail }));
  }

  function apply() {
    const state = settings();
    const motionState = state.reduced ? 'off' : 'on';
    const changed = root.dataset.motion !== motionState;
    root.dataset.spectrum = state.spectrum;
    root.dataset.motion = motionState;
    document.querySelector('meta[name="theme-color"]').content = state.spectrum === 'paper' ? '#e8e7dd' : '#151613';
    if (changed) announce('motion', { reduced: state.reduced });
    announce('settings', state);
  }

  window.simpuiSettings = settings;
  window.simpuiTraces = traces;
  window.simpuiSetSpectrum = (value) => {
    if (!['paper', 'graphite'].includes(value) || value === spectrum) return;
    spectrum = value;
    save();
    apply();
  };
  window.simpuiSetMotion = (value) => {
    if (!['system', 'on', 'off'].includes(value) || value === motion) return;
    motion = value;
    save();
    apply();
  };
  document.addEventListener('simpui:trace', (event) => {
    const id = event.detail?.id;
    if (!allowed.includes(id) || traced.has(id)) return;
    traced.add(id);
    save();
    announce('traces', { ids: traces() });
  });
  preference.addEventListener('change', apply);
  apply();
  root.classList.add('is-live');
})();
