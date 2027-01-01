(() => {
  const root = document.documentElement;
  const nav = document.querySelector('.phase-nav');
  const mast = document.querySelector('.masthead');
  const figure = document.querySelector('.work-stage');
  const caption = document.querySelector('[data-phase-caption]');
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const mobile = matchMedia('(max-width: 780px) and (min-height: 541px)');
  let current = -1;
  let lastProgress;
  let frame = 0;
  let stageHeight = 0;
  let headerHeight = 0;

  function paint() {
    frame = 0;
    if (document.hidden) return;
    const pointer = headerHeight + (mobile.matches ? stageHeight + 44 : Math.min(innerHeight * .42, 250));
    const tops = sections.map(section => section.getBoundingClientRect().top);
    const at = Math.max(0, tops.findLastIndex(top => top <= pointer));
    const phase = sections[at].id.slice(6);
    const available = (tops[at + 1] ?? sections[at].getBoundingClientRect().bottom) - tops[at];
    const progress = Math.round(100 * Math.max(0, Math.min(1, (pointer - tops[at]) / available))) / 100;
    if (at === current && progress === lastProgress) return;
    if (at !== current) {
      links[current]?.removeAttribute('aria-current');
      links[at].setAttribute('aria-current', 'step');
      caption.textContent = `${links[at].firstElementChild.textContent} · ${links[at].lastElementChild.textContent}`;
      root.dataset.phase = phase;
    }
    current = at;
    lastProgress = progress;
    document.dispatchEvent(new CustomEvent('simpui:phase', {detail: {phase, progress}}));
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function measure() {
    stageHeight = figure.offsetHeight;
    headerHeight = mast.offsetHeight;
    root.style.setProperty('--stage-measure', `${stageHeight}px`);
    schedule();
  }

  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', measure, {passive: true});
  document.addEventListener('visibilitychange', schedule);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(figure);
    observer.observe(mast);
  }
  root.classList.add('is-live');
  measure();
  if (links.some(link => link.hash === location.hash)) {
    const target = document.getElementById(location.hash.slice(1));
    requestAnimationFrame(() => { target?.scrollIntoView(); schedule(); });
  }
})();
