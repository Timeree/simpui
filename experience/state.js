(() => {
  const defaults = { x: 54, y: 46, depth: 56, density: 56, offset: 20, light: 36 };
  const fields = Object.keys(defaults);
  const storageKey = 'simpui-work-v1';
  const shareKey = 'work';

  function apply(base, patch) {
    const result = { ...base };
    for (const field of fields) {
      if (!patch || !Object.hasOwn(patch, field)) continue;
      const value = patch[field];
      if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) continue;
      const number = Number(value);
      if (Number.isFinite(number)) result[field] = Math.round(Math.min(100, Math.max(0, number)));
    }
    return result;
  }

  function restoreLocal() {
    try { return apply(defaults, JSON.parse(localStorage.getItem(storageKey))); }
    catch { return { ...defaults }; }
  }

  function restoreShared() {
    const parts = new URL(location.href).searchParams.get(shareKey)?.split('.');
    if (!parts || parts.shift() !== 'v1' || parts.length !== fields.length ||
        parts.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 100)) return null;
    return Object.fromEntries(fields.map((field, index) => [field, Number(parts[index])]));
  }

  function workURL(snapshot) {
    const url = new URL(location.href);
    const query = url.search ? url.search.slice(1).split('&').filter((part) => !new URLSearchParams(`&${part}`).has(shareKey)) : [];
    if (snapshot) query.push(`${shareKey}=v1.${fields.map((field) => snapshot[field]).join('.')}`);
    url.search = query.join('&');
    return url.href;
  }

  let state = restoreShared() || restoreLocal();
  const get = () => ({ ...state });

  function update(next, reset = false) {
    const changed = fields.some((field) => state[field] !== next[field]);
    if (!changed && !reset) return;
    state = next;
    try {
      if (reset) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}

    // Keep an opened print link intact until the visitor makes it their own.
    if (new URL(location.href).searchParams.has(shareKey)) {
      try { history.replaceState(history.state, '', workURL()); } catch {}
    }
    if (changed) document.dispatchEvent(new CustomEvent('simpui:work', { detail: get() }));
  }

  window.simpuiWork = {
    get,
    set: (patch) => update(apply(state, patch)),
    reset: () => update({ ...defaults }, true),
    shareURL: () => workURL(state),
  };
})();
