(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.site-progress');
  const links = Array.from(document.querySelectorAll('.site-rail a'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-rail a'));
  const currentChapter = document.querySelector('.wayfinding-current');
  const currentTechnique = document.querySelector('.wayfinding-technique-current');
  const landmarks = links.map((link) => document.getElementById(link.hash.slice(1)));
  const wayfinding = document.querySelector('.mobile-rail .wayfinding');
  const summary = wayfinding?.querySelector('summary');
  const dialog = document.querySelector('.scene-finder');
  let positions = [];
  let available = 0;
  let active = -1;
  let frame = 0;

  function render() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const pointer = y + innerHeight * .42;
    const at = available && y >= available - 1 ? landmarks.length - 1 : Math.max(0, positions.findLastIndex((pos) => pos <= pointer));
    if (at !== active) {
      links[active]?.removeAttribute('aria-current');
      links[at]?.setAttribute('aria-current', 'location');
      mobileLinks[active]?.removeAttribute('aria-current');
      mobileLinks[at]?.setAttribute('aria-current', 'location');
      const chapter = mobileLinks[at];
      if (currentChapter && chapter) currentChapter.textContent = `章节 ${String(at + 1).padStart(2, '0')}/${String(links.length).padStart(2, '0')} · ${chapter.dataset.name}`;
      if (currentTechnique && chapter) currentTechnique.textContent = chapter.dataset.technique;
      active = at;
    }
    progress.style.setProperty('--page-progress', available ? Math.min(1, y / available) : 0);
  }

  function measure() {
    positions = landmarks.map((section) => section ? section.getBoundingClientRect().top + scrollY : Infinity);
    available = Math.max(0, root.scrollHeight - innerHeight);
    requestRender();
  }

  function requestRender() { if (!frame) frame = requestAnimationFrame(render); }

  addEventListener('scroll', requestRender, { passive: true });
  addEventListener('resize', measure, { passive: true });
  const observer = new ResizeObserver(measure);
  observer.observe(document.querySelector('main'));
  observer.observe(header);
  landmarks.filter(Boolean).forEach((section) => observer.observe(section));
  measure();

  mobileLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      const target = document.getElementById(link.hash.slice(1));
      if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      wayfinding.open = false;
    });
  });
  wayfinding?.addEventListener('keydown', (event) => {
    if (event.isComposing || event.key !== 'Escape' || !wayfinding.open) return;
    event.preventDefault();
    wayfinding.open = false;
    summary.focus({ preventScroll: true });
  });
  wayfinding?.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !wayfinding.contains(event.relatedTarget) && !dialog.contains(event.relatedTarget)) wayfinding.open = false;
  });
  if (wayfinding) document.addEventListener('pointerdown', (event) => {
    if (wayfinding.open && !wayfinding.contains(event.target) && !dialog.contains(event.target)) wayfinding.open = false;
  });

  const trigger = document.querySelector('[data-open-finder]');
  const input = document.querySelector('#finder-query');
  const empty = dialog.querySelector('.finder-empty');
  const results = Array.from(dialog.querySelectorAll('.finder-items li'));
  let returnTo;
  let destination;

  function filter() {
    const terms = input.value.toLocaleLowerCase().trim().split(/[\s,，]+/u).filter(Boolean);
    let matches = 0;
    results.forEach((result) => {
      const tokens = `${result.textContent} ${result.dataset.keywords || ''}`.toLocaleLowerCase();
      result.hidden = !terms.every((term) => tokens.includes(term));
      if (!result.hidden) matches++;
    });
    empty.hidden = matches !== 0;
  }

  function open() {
    if (dialog.open) return;
    returnTo = document.activeElement;
    input.value = '';
    filter();
    dialog.showModal();
    input.focus();
  }

  function visit(link) {
    if (link.hash && link.pathname === location.pathname) destination = document.getElementById(link.hash.slice(1));
    dialog.close();
  }

  trigger.addEventListener('click', open);
  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => {
    if (!event.isComposing && event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.isComposing || !['Enter', 'ArrowDown'].includes(event.key)) return;
    const first = results.find((result) => !result.hidden)?.querySelector('a');
    if (!first) return;
    event.preventDefault();
    if (event.key === 'Enter') first.click();
    else first.focus();
  });
  dialog.addEventListener('click', (event) => {
    const link = event.target.closest('.finder-items a');
    if (link && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) visit(link);
  });
  let backdropPress = false;
  function outside(event) {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom);
  }
  dialog.addEventListener('pointerdown', (event) => { backdropPress = outside(event); });
  dialog.addEventListener('click', (event) => { if (backdropPress && outside(event)) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    } else if (returnTo && returnTo !== document.body) {
      returnTo.focus({ preventScroll: true });
    } else {
      trigger.focus({ preventScroll: true });
    }
    destination = null;
  });
  document.addEventListener('keydown', (event) => {
    if (event.isComposing || event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  });
})();
