(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const list = (value) => Array.isArray(value) ? value : [];
  const str = (value) => typeof value === 'string' ? value.trim() : '';
  const han = /\p{Script=Han}/u;
  const fmt = new Intl.NumberFormat('zh-CN');
  const collator = new Intl.Collator('zh-Hans', { numeric: true, sensitivity: 'base' });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const main = $('#main');
  const home = $('#home-view');
  const catalogHost = $('#catalog-browser');
  const page = $('#page-view');
  const dialog = $('#pattern-detail');
  const detailPreview = $('#detail-preview');
  const detailWorkbench = $('#detail-workbench');
  const historyScroll = new Map();
  const batchSize = 12;
  const corePreferences = { query: '', category: '', sort: 'recommended', limit: batchSize };
  let pageKey = '';
  let pageCleanup = () => {};
  let drawerCleanup = () => {};
  let drawerOpener;
  let drawerEntry;
  let inPageSearch;
  let atlasQuery = '';
  let serial = 0;

  function node(tag, className = '', text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function action(label, className, handler) {
    const button = node('button', className, label);
    button.type = 'button';
    if (handler) button.addEventListener('click', handler);
    return button;
  }

  function link(label, href, className = '', arrow) {
    const anchor = node('a', className, label);
    anchor.href = href;
    if (arrow) anchor.append(icon(arrow));
    return anchor;
  }

  function localized(element, text) {
    element.textContent = text;
    element.lang = han.test(text) ? 'zh-Hans' : 'en';
    return element;
  }

  const categoryNames = {
    navigation: '导航结构', surfaces: '内容容器', controls: '输入控件', feedback: '状态反馈',
    data: '数据展示', motion: '交互动效', visual: '视觉效果', views: '应用视图',
  };
  const groupDefaults = [
    { id: 'platform', name: 'Platform design', nameZh: '平台设计', descriptionZh: '操作系统如何处理导航、控件与反馈。' },
    { id: 'system', name: 'Design systems', nameZh: '产品设计系统', descriptionZh: '为不同产品任务建立一致的组件规则。' },
    { id: 'visual', name: 'Visual languages', nameZh: '视觉语言', descriptionZh: '从排版、色彩与材质出发，形成不同的界面性格。' },
  ];
  const lab = window.SIMPUI_STYLE_LAB || {};
  const groups = groupDefaults.map((group) => ({ ...group, ...list(lab.groups).find((item) => item?.id === group.id) }));
  const groupById = new Map(groups.map((group) => [group.id, group]));
  const styles = list(lab.styles ?? window.SIMPUI_STYLE_PACKS).filter((style) => str(style?.id) && str(style.name || style.nameZh));
  const styleById = new Map(styles.map((style) => [style.id, style]));
  const fromCatalog = window.SIMPUI_CATALOG;
  const coreSource = list(Array.isArray(fromCatalog) ? fromCatalog : fromCatalog?.entries ?? fromCatalog?.items);
  const componentKit = list(window.SIMPUI_COMPONENT_CATALOG);
  const appViews = list(window.SIMPUI_VIEW_CATALOG).map((entry) => ({ ...entry, category: 'views' }));
  const allCore = [...coreSource, ...componentKit, ...appViews].filter((entry) => str(entry?.id) && str(entry.name || entry.nameZh));
  const allSamples = list(lab.entries).filter((entry) => str(entry?.id) && styleById.has(entry.styleId));

  function primaryName(item) { return str(item.nameZh) || str(item.name); }

  function originalName(item) {
    return str(item.name) && normalized(item.name) !== normalized(primaryName(item)) ? str(item.name) : '';
  }

  function normalized(value) {
    return str(value).normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase().replace(/[\p{Pd}_/\s]+/gu, ' ').trim();
  }

  function searchText(values) { return normalized(values.flat(Infinity).filter((value) => typeof value === 'string').join(' ')); }
  function words(value) { return normalized(value).split(/\s+/).filter(Boolean); }

  function matches(record, query) {
    return query.every((word) => record.search.includes(word)) || record.search.replace(/\s+/g, '').includes(query.join(''));
  }

  function nameRank(item, query) {
    const names = [item.name, item.nameZh].map(normalized);
    if (names.includes(query)) return 0;
    if (names.some((name) => name.startsWith(query))) return 1;
    if (names.some((name) => name.includes(query))) return 2;
    return 3;
  }

  function styleSearch(style) {
    const hint = normalized([style.id, style.name, style.nameZh].join(' '));
    return searchText([
      style.id, style.name, style.nameZh, style.summaryZh, list(style.aliases), list(style.tags), list(style.traits),
      groupById.get(style.group)?.name, groupById.get(style.group)?.nameZh,
      style.group === 'platform' && hint.includes('material') ? 'Android 安卓 谷歌' : '',
      style.group === 'platform' && /\bios\b/.test(hint) ? 'iPhone Apple 苹果' : '',
    ]);
  }

  function indexedEntries(entries) {
    return entries.map((entry, index) => {
      const style = styleById.get(entry.styleId);
      const category = str(entry.category) || 'other';
      const categoryZh = str(entry.categoryZh) || categoryNames[category] || category;
      const tags = list(entry.tags).map(str).filter(Boolean);
      return {
        ...entry, category, categoryZh, tags, index: index + 1,
        search: searchText([
          entry.name, entry.nameZh, entry.id, entry.description, entry.descriptionZh, entry.technique, entry.techniqueZh,
          category, categoryZh, entry.difficulty, tags, list(entry.synonyms), list(entry.aliases), style ? styleSearch(style) : '',
        ]),
      };
    });
  }

  const indexedStyles = styles.map((style) => ({ ...style, search: styleSearch(style) }));
  const core = indexedEntries(allCore);
  const openingSet = new Map([
    'sliding-tabs', 'toggle-switch', componentKit.find((entry) => /confirm/i.test(str(entry?.id)))?.id,
    'selectable-bar-chart', 'range-slider', 'toast-notification',
    'expandable-panel', 'segmented-control', 'comparison-slider',
    'inline-validation', 'sortable-table', 'spring-button',
  ].filter(Boolean).map((id, index) => [id, index]));
  const recommendation = (entry) => openingSet.get(entry.id) ?? openingSet.size + entry.index;
  const samples = indexedEntries(allSamples);
  const entries = [...samples, ...core];
  const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
  const rankedFamilies = new Map(groups.map((group) => [group.id, styles.filter((style) => style.group === group.id)]));

  function paintTheme(theme) {
    root.dataset.theme = theme;
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#15171c' : '#f5f6f8';
    const toggle = $('#theme-toggle');
    const label = theme === 'dark' ? '切换为浅色主题' : '切换为深色主题';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    $('use', toggle).setAttribute('href', theme === 'dark' ? '#icon-sun' : '#icon-moon');
  }

  function setupTheme() {
    let preference;
    try { preference = localStorage.getItem('simpui-theme'); } catch {}
    if (!['light', 'dark'].includes(preference)) preference = null;
    const apply = () => paintTheme(preference || (systemTheme.matches ? 'dark' : 'light'));
    apply();
    systemTheme.addEventListener('change', apply);
    $('#theme-toggle').addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('simpui-theme', preference); } catch {}
      apply();
    });
  }

  function portrait(style) {
    const slot = node('div', 'portrait-slot');
    slot.setAttribute('aria-hidden', 'true');
    slot.inert = true;
    if (typeof lab.mountPreview === 'function') lab.mountPreview(slot, style);
    return slot;
  }

  function styleCard(style, heading = 'h3') {
    const card = link('', `#style/${style.id}`, 'style-card');
    const info = node('div', 'style-card-info');
    const name = localized(node(heading, 'style-card-title'), primaryName(style));
    const original = originalName(style);
    if (original && han.test(primaryName(style))) name.append(localized(node('small'), original));
    const expand = node('span', 'card-expand');
    expand.append(icon('expand'));
    info.append(name, expand);
    if (style.summaryZh) info.append(node('p', '', style.summaryZh));
    card.append(portrait(style), info);
    return card;
  }

  function styleGrid(items, titleTag) {
    const grid = node('div', 'style-grid');
    grid.append(...items.map((style) => styleCard(style, titleTag)));
    return grid;
  }

  function sectionHeading(title, description, more) {
    const heading = node('div', 'section-heading');
    const text = node('div');
    text.append(node('h2', '', title));
    if (description) text.append(node('p', '', description));
    heading.append(text);
    if (more) heading.append(more);
    return heading;
  }

  function empty(title, text, control) {
    const state = node('div', 'empty-state');
    const symbol = node('span', 'empty-icon');
    symbol.append(icon('search'));
    state.append(symbol, node('h2', '', title), node('p', '', text));
    if (control) state.append(control);
    return state;
  }

  function nameNodes(target, item) {
    localized(target, primaryName(item));
    const original = originalName(item);
    if (original) target.append(localized(node('small', 'pattern-original'), original));
  }

  function styleLink(style) {
    const row = link('', `#style/${style.id}`, 'style-link');
    const name = node('span');
    nameNodes(name, style);
    row.append(name, icon('right'));
    return row;
  }

  function atlasDirectory() {
    const directory = node('div', 'atlas-directory');
    for (const group of groups) {
      const items = rankedFamilies.get(group.id);
      if (!items.length) continue;
      const section = node('section', 'atlas-family');
      const heading = node('h2', '', group.nameZh);
      heading.id = `style-family-${group.id}`;
      section.setAttribute('aria-labelledby', heading.id);
      const examples = node('ul', 'atlas-examples');
      for (const style of items.slice(0, 3)) {
        const row = node('li');
        row.append(styleLink(style));
        examples.append(row);
      }
      const more = link(`全部 ${fmt.format(items.length)} 种`, `#atlas/${group.id}`, 'text-action', 'right');
      more.setAttribute('aria-label', `查看全部 ${fmt.format(items.length)} 种${group.nameZh}`);
      section.append(heading, examples, more);
      directory.append(section);
    }
    return directory;
  }

  function searchResult(entry) {
    const trigger = action('', 'search-result', () => openSample(entry, trigger));
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    const text = node('span');
    const names = node('strong', 'pattern-name');
    nameNodes(names, entry);
    const context = styleById.get(entry.styleId);
    text.append(names, node('small', '', `${context ? primaryName(context) : '组件库'} · ${entry.categoryZh}`));
    const expand = node('span', 'card-expand');
    expand.append(icon('expand'));
    trigger.append(text, expand);
    return trigger;
  }

  function searchSection(label, found, renderItem) {
    const section = node('section', 'search-section');
    const items = node('div', 'search-list');
    let shown = 0;
    const more = action('显示更多', 'minor-button search-more', () => appendNext(true));
    function appendNext(moveFocus) {
      const next = found.slice(shown, shown + batchSize).map(renderItem);
      items.append(...next);
      shown += next.length;
      more.hidden = shown === found.length;
      if (moveFocus) next[0]?.focus();
    }
    section.append(sectionHeading(`${label} · ${fmt.format(found.length)}`), items, more);
    appendNext(false);
    return section;
  }

  function showAtlas() {
    const compare = styles.length >= 2 ? link('风格对照', '#compare', 'minor-button', 'right') : undefined;
    page.append(intro('设计风格', '在不同的平台与设计语言中，试玩相同类型的组件。', '', compare));
    if (!styles.length) {
      page.append(empty('设计风格暂不可用', '尚未加载风格数据。', link('浏览组件库', '#techniques', 'minor-button', 'right')));
      return;
    }
    const directory = atlasDirectory();
    const status = node('p', 'sr-only');
    status.setAttribute('role', 'status');
    const results = node('div');
    results.id = 'search-results';
    const { wrapper, input, reset } = searchBox('atlas-search', '搜索风格或风格示例', results.id, atlasQuery, (value) => {
      atlasQuery = value;
      render();
    });
    const toolbar = node('div', 'toolbar atlas-toolbar');
    toolbar.append(wrapper);
    inPageSearch = input;
    page.append(toolbar, status, directory, results);
    render();

    function render() {
      const query = words(atlasQuery);
      directory.hidden = Boolean(query.length);
      results.hidden = !query.length;
      results.replaceChildren();
      if (!query.length) {
        status.textContent = '';
        return;
      }
      const phrase = query.join(' ');
      const find = (items) => items.filter((item) => matches(item, query)).sort((a, b) => nameRank(a, phrase) - nameRank(b, phrase));
      const foundStyles = find(indexedStyles);
      const foundSamples = find(samples);
      status.textContent = `找到 ${fmt.format(foundStyles.length)} 种风格、${fmt.format(foundSamples.length)} 个示例`;
      if (foundStyles.length) results.append(searchSection('设计风格', foundStyles, styleLink));
      if (foundSamples.length) results.append(searchSection('互动示例', foundSamples, searchResult));
      if (!foundStyles.length && !foundSamples.length) {
        results.append(empty('没有匹配项', '试试风格或示例的中英文名称。', action('清除搜索', 'minor-button', reset)));
      }
    }
  }

  function breadcrumb(trail) {
    const nav = node('nav', 'breadcrumb');
    nav.setAttribute('aria-label', '面包屑');
    nav.append(link('设计风格', '#atlas'));
    for (const [label, href] of trail) {
      const divider = node('span', '', '/');
      divider.setAttribute('aria-hidden', 'true');
      const item = href ? link(label, href) : node('span', '', label);
      if (!href) item.setAttribute('aria-current', 'page');
      nav.append(divider, item);
    }
    return nav;
  }

  function intro(title, summary, original, control) {
    const header = node('header', 'page-intro');
    const words = node('div');
    const heading = localized(node('h1', 'page-title'), title);
    heading.tabIndex = -1;
    words.append(heading);
    if (original) words.append(localized(node('p', 'page-original'), original));
    if (summary) words.append(node('p', 'page-description', summary));
    header.append(words);
    if (control) header.append(control);
    return header;
  }

  function styleNotes(style) {
    const notes = node('details', 'style-notes');
    const summary = node('summary', '', '设计要点与参考');
    summary.append(icon('chevron'));
    const body = node('div', 'notes-body');
    const traits = node('dl', 'notes-traits');
    for (const trait of list(style.traits)) {
      if (!Array.isArray(trait) || !str(trait[0]) || !str(trait[1])) continue;
      const block = node('div');
      block.append(node('dt', '', trait[0]), node('dd', '', trait[1]));
      traits.append(block);
    }
    if (traits.childElementCount) body.append(traits);
    if (/^https?:\/\//i.test(str(style.source?.url))) {
      const source = node('p', 'notes-source', '参考：');
      const anchor = link(str(style.source.label) || '设计文档', style.source.url, '', 'expand');
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      source.append(anchor);
      body.append(source);
    }
    if (!body.childElementCount) return null;
    notes.append(summary, body);
    return notes;
  }

  function showGroup(group) {
    const items = rankedFamilies.get(group.id);
    page.append(breadcrumb([[group.nameZh]]), intro(group.nameZh, group.descriptionZh, group.name));
    if (items.length) page.append(styleGrid(items, 'h2'));
    else page.append(empty('这一系列暂无风格', '请返回设计风格，或浏览组件库。', link('浏览组件库', '#techniques', 'minor-button', 'right')));
  }

  function showStyle(style) {
    const group = groupById.get(style.group);
    const trail = group ? [[group.nameZh, `#atlas/${group.id}`], [primaryName(style)]] : [[primaryName(style)]];
    page.append(breadcrumb(trail), intro(primaryName(style), style.summaryZh, originalName(style),
      link('风格对照', `#compare/${style.id}`, 'minor-button', 'right')));
    const notes = styleNotes(style);
    if (notes) page.append(notes);
    const matchesStyle = samples.filter((entry) => entry.styleId === style.id);
    if (!matchesStyle.length) {
      page.append(empty('暂无互动示例', '该风格的说明仍可浏览。'));
      return;
    }
    const cards = [];
    for (const [family, title, description] of [
      [false, '交互样例', '直接在卡片中试玩，点名称查看实现技法。'],
      [true, '底层细节', '检查字阶、间距、层级和交互状态。'],
    ]) {
      const subset = matchesStyle.filter((entry) => (entry.category === 'Foundations' || entry.categoryZh === '底层细节') === family);
      if (!subset.length) continue;
      const section = node('section', 'family-section');
      const heading = sectionHeading(title, description);
      const headingId = family ? 'style-foundations-title' : 'style-interactions-title';
      $('h2', heading).id = headingId;
      section.setAttribute('aria-labelledby', headingId);
      const grid = node('div', 'pattern-grid');
      subset.forEach((entry) => {
        const card = patternCard(entry, matchesStyle.indexOf(entry) + 1);
        cards.push(card);
        grid.append(card.element);
      });
      section.append(heading, grid);
      page.append(section);
    }
    pageCleanup = () => cards.forEach((card) => card.cleanup());
  }

  function showCompare(styleId) {
    page.append(breadcrumb([['风格对照']]), intro('风格对照', '并排试玩两种设计语言，比较同一类组件的结构、状态与动效。'));
    if (typeof lab.mountComparison !== 'function' || styles.length < 2) {
      page.append(empty('暂无法对照', '加载至少两种设计风格后即可并排试玩。'));
      return;
    }
    const comparison = node('div', 'comparison-shell');
    page.append(comparison);
    const cleanup = lab.mountComparison(comparison, styleId);
    if (typeof cleanup === 'function') pageCleanup = cleanup;
  }

  function searchBox(id, name, target, value, onChange) {
    const wrapper = node('div', 'search-box');
    wrapper.setAttribute('role', 'search');
    wrapper.setAttribute('aria-label', name);
    const label = node('label', 'sr-only', name);
    const input = node('input');
    input.id = id;
    label.htmlFor = id;
    input.setAttribute('aria-keyshortcuts', '/');
    input.setAttribute('aria-controls', target);
    input.type = 'search';
    input.placeholder = name;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.value = value;
    const key = node('kbd', '', '/');
    key.setAttribute('aria-hidden', 'true');
    function reset() {
      input.value = '';
      input.focus();
      sync();
    }
    const clear = action('', 'icon-button search-clear', reset);
    clear.setAttribute('aria-label', '清除搜索');
    clear.append(icon('close'));
    function paint() { clear.hidden = !input.value; key.hidden = Boolean(input.value); }
    function sync(event) {
      paint();
      if (!event?.isComposing) onChange(input.value);
    }
    paint();
    input.addEventListener('input', sync);
    input.addEventListener('compositionend', sync);
    wrapper.append(icon('search'), label, input, key, clear);
    return { wrapper, input, reset };
  }

  function showCatalog() {
    if (!core.length) {
      catalogHost.append(empty('组件库暂不可用', '尚未加载互动示例。', link('浏览设计风格', '#atlas', 'minor-button', 'right')));
      return;
    }
    const grid = node('div', 'pattern-grid');
    grid.id = 'technique-grid';
    const { wrapper, input, reset } = searchBox('core-search', '搜索组件、技法或标签', grid.id, corePreferences.query, (value) => {
      if (corePreferences.query === value) return;
      update({ query: value });
    });
    inPageSearch = input;
    const toolbar = node('div', 'toolbar catalog-toolbar');
    const sortBox = node('div', 'sort-box');
    const sortLabel = node('label', 'sr-only', '排序');
    const select = node('select');
    select.id = 'technique-sort';
    select.setAttribute('aria-controls', grid.id);
    sortLabel.htmlFor = select.id;
    for (const [value, label] of [['recommended', '推荐顺序'], ['catalog', '目录顺序'], ['name', '中文名称'], ['en', '英文名称']]) {
      const option = node('option', '', label);
      option.value = value;
      select.append(option);
    }
    select.value = corePreferences.sort;
    sortBox.append(sortLabel, select, icon('chevron'));
    toolbar.append(wrapper, sortBox);
    const filters = node('div', 'filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', '按组件分类');
    const categories = new Map([
      ['', '全部'], ['navigation', '导航'], ['surfaces', '容器'], ['controls', '控件'], ['feedback', '反馈'],
      ['data', '数据'], ['motion', '动效'], ['visual', '视觉'], ['views', '应用视图'],
    ]);
    const filterButtons = [...categories].filter(([value]) => !value || core.some((entry) => entry.category === value)).map(([value, label]) => {
      const button = action(label, 'filter-button', () => { if (corePreferences.category !== value) update({ category: value }); });
      button.setAttribute('aria-controls', grid.id);
      return [value, button];
    });
    filters.append(...filterButtons.map(([, button]) => button));
    const count = node('p', 'result-count catalog-count');
    count.setAttribute('role', 'status');
    const facets = node('div', 'catalog-facets');
    facets.append(filters, count);
    const nothing = empty('没有匹配的示例', '试试其他名称、标签或分类。', action('清除筛选', 'minor-button', () => {
      update({ category: '', query: '' });
      reset();
    }));
    const more = action('显示更多', 'minor-button', () => {
      const firstNew = grid.children.length;
      corePreferences.limit += batchSize;
      render();
      grid.children[firstNew]?.querySelector('.pattern-open')?.focus();
    });
    more.setAttribute('aria-controls', grid.id);
    const pager = node('div', 'catalog-more');
    pager.append(more);
    const region = node('section');
    const heading = node('h2', 'sr-only', '互动示例');
    heading.id = 'catalog-results-title';
    region.setAttribute('aria-labelledby', heading.id);
    region.append(heading, grid, nothing, pager);
    const cards = new Map();

    function update(changes) {
      Object.assign(corePreferences, changes, { limit: batchSize });
      render();
    }

    function render() {
      const { category, query, sort, limit } = corePreferences;
      const tokens = words(query);
      const phrase = tokens.join(' ');
      const found = core.filter((entry) => (!category || entry.category === category) && matches(entry, tokens));
      if (sort === 'name') found.sort((a, b) => collator.compare(primaryName(a), primaryName(b)));
      if (sort === 'en') found.sort((a, b) => collator.compare(a.name, b.name));
      if (sort === 'recommended') {
        found.sort((a, b) => (phrase ? nameRank(a, phrase) - nameRank(b, phrase) : 0) || recommendation(a) - recommendation(b));
      }
      const shown = found.slice(0, limit);
      const ids = new Set(shown.map((entry) => entry.id));
      for (const [id, card] of cards) {
        if (ids.has(id)) continue;
        card.cleanup();
        card.element.remove();
        cards.delete(id);
      }
      shown.forEach((entry, index) => {
        if (!cards.has(entry.id)) cards.set(entry.id, patternCard(entry, entry.index));
        const { element } = cards.get(entry.id);
        if (element !== grid.children[index]) grid.insertBefore(element, grid.children[index] || null);
      });
      for (const [value, button] of filterButtons) button.setAttribute('aria-pressed', String(value === category));
      const summary = shown.length < found.length ? `显示 ${fmt.format(shown.length)} / ${fmt.format(found.length)} 个示例` : `${fmt.format(found.length)} 个示例`;
      if (count.textContent !== summary) count.textContent = summary;
      nothing.hidden = Boolean(found.length);
      grid.hidden = !found.length;
      pager.hidden = shown.length === found.length;
      more.textContent = `显示更多（${fmt.format(Math.min(batchSize, found.length - shown.length))} 个）`;
    }
    select.addEventListener('change', () => update({ sort: select.value }));
    catalogHost.append(toolbar, facets, region);
    render();
    pageCleanup = () => cards.forEach((card) => card.cleanup());
  }

  function sampleLabel(target, entry, number) {
    const figure = node('span', 'specimen-number', String(number).padStart(2, '0'));
    figure.setAttribute('aria-hidden', 'true');
    const style = styleById.get(entry.styleId);
    target.replaceChildren(figure, document.createTextNode(style ? `${primaryName(style)} · ${entry.categoryZh}` : entry.categoryZh));
  }

  function instruction(entry) { return str(entry.interactionZh || entry.demo?.hintZh || entry.instructionZh || (entry.styleId ? entry.descriptionZh : '')); }

  function mountDemo(host, entry) {
    host.replaceChildren();
    host.dataset.demoKind = entry.styleId ? 'style' : 'core';
    host.setAttribute('aria-label', `${primaryName(entry)}预览`);
    if (typeof entry.mount === 'function') {
      const cleanup = entry.mount(host, entry, { reducedMotion: reduce.matches });
      return typeof cleanup === 'function' ? cleanup : () => {};
    }
    const demo = coreMounters[entry.demo?.type]?.[entry.demo?.variant];
    if (!demo) {
      host.append(node('p', 'demo-unavailable', '此示例暂不可用'));
      return () => {};
    }
    const stage = node('div', `core-stage demo-${entry.demo.type}-${entry.demo.variant}`);
    host.append(stage);
    const cleanup = demo(stage);
    return typeof cleanup === 'function' ? cleanup : () => {};
  }

  function patternCard(entry, number) {
    const element = $('#pattern-template').content.firstElementChild.cloneNode(true);
    element.dataset.entryId = entry.id;
    const title = $('.card-title', element);
    title.id = `sample-title-${entry.id}`;
    element.setAttribute('aria-labelledby', title.id);
    const button = $('.pattern-open', element);
    button.addEventListener('click', () => openSample(entry, button));
    localized($('.pattern-name', element), primaryName(entry));
    textOrHide($('.pattern-original', element), originalName(entry));
    const label = $('.card-label', element);
    if (entry.styleId) sampleLabel(label, entry, number);
    else label.remove();
    textOrHide($('.card-instruction', element), instruction(entry));
    const cleanup = mountDemo($('.pattern-demo', element), entry);
    return { element, cleanup };
  }

  function textOrHide(target, value) {
    target.textContent = value;
    target.hidden = !value;
  }

  function mountDrawerDemo(entry) {
    const cleanupDemo = mountDemo(detailPreview, entry);
    const workbench = window.SIMPUI_WORKBENCH;
    const cleanupWorkbench = !entry.styleId && typeof workbench?.mount === 'function'
      ? workbench.mount(detailWorkbench, detailPreview, entry)
      : undefined;
    return () => {
      if (typeof cleanupWorkbench === 'function') cleanupWorkbench();
      detailWorkbench.replaceChildren();
      cleanupDemo();
    };
  }

  function showDrawer(entry) {
    if (drawerEntry === entry && dialog.open) return;
    drawerCleanup();
    drawerEntry = entry;
    const number = entry.styleId ? samples.filter((item) => item.styleId === entry.styleId).indexOf(entry) + 1 : entry.index;
    sampleLabel($('#detail-meta'), entry, number);
    localized($('#detail-title'), primaryName(entry));
    textOrHide($('#detail-original'), originalName(entry));
    const description = str(entry.descriptionZh || entry.description);
    const hint = instruction(entry);
    textOrHide($('#detail-description'), description);
    textOrHide($('#detail-instruction'), hint === description ? '' : hint);
    const technique = str(entry.techniqueZh || entry.technique);
    $('#detail-technique').hidden = !technique;
    localized($('#detail-technique-text'), technique);
    const tags = $('#detail-tags');
    tags.replaceChildren(...entry.tags.map((tag) => localized(node('li'), tag)));
    tags.hidden = entry.tags.length === 0;
    drawerCleanup = mountDrawerDemo(entry);
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('drawer-open');
    $('.drawer-scroll', dialog).scrollTop = 0;
    $('#detail-close').focus({ preventScroll: true });
  }

  function hideDrawer(restoreFocus) {
    if (!drawerEntry) return;
    drawerCleanup();
    drawerCleanup = () => {};
    drawerEntry = null;
    if (dialog.open) dialog.close();
    document.body.classList.remove('drawer-open');
    detailPreview.replaceChildren();
    if (restoreFocus) (drawerOpener?.isConnected ? drawerOpener : inPageSearch || currentHeading()).focus({ preventScroll: true });
    drawerOpener = null;
  }

  function openSample(entry, trigger) {
    if (dialog.open) return;
    drawerOpener = trigger;
    const hash = `#${pageKey}/sample/${encodeURIComponent(entry.id)}`;
    try {
      history.pushState({ simpuiDrawer: pageKey }, '', hash);
      syncRoute();
    } catch { location.hash = hash; }
  }

  function closeSample() {
    if (history.state?.simpuiDrawer === pageKey) history.back();
    else {
      history.replaceState(null, '', `#${pageKey}`);
      syncRoute();
    }
  }

  function currentRoute() {
    const parts = location.hash.slice(1).split('/').map((part) => {
      try { return decodeURIComponent(part); } catch { return ''; }
    });
    const sampleAt = parts.indexOf('sample');
    const entry = entriesById.get(sampleAt > 0 ? parts[sampleAt + 1] : parts[0] === 'pattern' ? parts[1] : '');
    let [view, id] = sampleAt > 0 ? parts.slice(0, sampleAt) : parts;
    if (view === 'pattern' && entry) [view, id] = entry.styleId ? ['style', entry.styleId] : ['techniques'];
    if (view === 'style' && styleById.has(id)) return { view, id, key: `style/${id}`, entry };
    if (view === 'atlas' && groupById.has(id)) return { view: 'group', id, key: `atlas/${id}`, entry };
    if (view === 'compare') return { view, id: styleById.has(id) ? id : undefined, key: styleById.has(id) ? `compare/${id}` : 'compare', entry };
    if (view === 'atlas') return { view, key: 'atlas', entry };
    return { view: 'techniques', key: 'techniques', entry };
  }

  function currentHeading() { return $('.page-title', home.hidden ? page : home) || main; }

  function syncRoute(initial = false) {
    const { view, id, key, entry } = currentRoute();
    if (key !== pageKey) {
      if (pageKey) historyScroll.set(pageKey, window.scrollY);
      hideDrawer(false);
      pageCleanup();
      pageCleanup = () => {};
      inPageSearch = undefined;
      pageKey = key;
      home.hidden = view !== 'techniques';
      page.hidden = view === 'techniques';
      catalogHost.replaceChildren();
      page.replaceChildren();
      const activeNav = view === 'techniques' ? view : 'atlas';
      document.querySelectorAll('[data-nav]').forEach((item) => {
        if (item.dataset.nav === activeNav) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      if (view === 'techniques') showCatalog();
      else if (view === 'atlas') showAtlas();
      else if (view === 'group') showGroup(groupById.get(id));
      else if (view === 'style') showStyle(styleById.get(id));
      else if (view === 'compare') showCompare(id);
      const heading = currentHeading();
      document.title = `SimpUI — ${heading.textContent}`;
      if (!initial) {
        window.scrollTo(0, historyScroll.get(key) || 0);
        if (!entry) heading.focus({ preventScroll: true });
      }
    }
    if (entry) showDrawer(entry);
    else hideDrawer(true);
  }

  function demoButton(label, handler, variant = '') { return action(label, `demo-button${variant ? ` ${variant}` : ''}`, handler); }
  function demoRow(...children) { const row = node('div', 'demo-row'); row.append(...children); return row; }
  function demoStatus(text = '') { const status = node('p', 'demo-status', text); status.setAttribute('role', 'status'); return status; }
  function uniqueId() { return `simpui-demo-${++serial}`; }

  function demoGroup(label, className = '') {
    const group = node('div', `demo-row ${className}`);
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    return group;
  }

  function demoChoices(label, names, onChange, initial = 0, style = '') {
    const group = demoGroup(label, style);
    const buttons = names.map((name, i) => demoButton(name, () => select(i)));
    function select(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      onChange(index);
    }
    group.append(...buttons);
    select(initial);
    return group;
  }

  function demoRange(label, min, max, initial, onChange, unit = '') {
    const box = node('label', 'demo-range');
    const head = node('span', 'demo-range-head');
    const name = node('span', '', label);
    const value = node('span', 'demo-number');
    value.setAttribute('aria-hidden', 'true');
    const slider = node('input');
    slider.type = 'range';
    slider.min = String(min);
    slider.max = String(max);
    slider.value = String(initial);
    head.append(name, value);
    box.append(head, slider);
    function update() {
      value.textContent = `${slider.value}${unit}`;
      if (unit) slider.setAttribute('aria-valuetext', value.textContent);
      onChange(Number(slider.value));
    }
    slider.addEventListener('input', update);
    update();
    return box;
  }

  function svgNode(tag, attributes = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  function playMotion(element, frames, options) {
    return !reduce.matches && typeof element.animate === 'function' ? element.animate(frames, options) : null;
  }

  const navDemos = {
    tabs(stage) {
      const tablist = node('div', 'demo-tabs');
      tablist.setAttribute('role', 'tablist');
      tablist.setAttribute('aria-label', '工作台');
      const panel = node('div', 'demo-tab-panel');
      panel.id = uniqueId();
      panel.tabIndex = 0;
      panel.setAttribute('role', 'tabpanel');
      const labels = ['概览', '项目', '记录'];
      const copy = ['本周完成 8 项', '3 个进行中的项目', '最近更新 · 周四'];
      const tabs = labels.map((label, index) => {
        const tab = demoButton(label, () => select(index));
        tab.id = uniqueId();
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        tab.addEventListener('keydown', (event) => {
          const next = { ArrowRight: (index + 1) % labels.length, ArrowLeft: (index + labels.length - 1) % labels.length, Home: 0, End: labels.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          select(next);
          tabs[next].focus();
        });
        return tab;
      });
      function select(index) {
        tablist.style.setProperty('--tab-index', index);
        panel.textContent = copy[index];
        panel.setAttribute('aria-labelledby', tabs[index].id);
        tabs.forEach((tab, i) => {
          tab.tabIndex = i === index ? 0 : -1;
          tab.setAttribute('aria-selected', String(i === index));
        });
      }
      tablist.append(...tabs);
      stage.append(tablist, panel);
      select(0);
    },
    rail(stage) {
      const layout = node('div', 'demo-rail');
      const bar = demoGroup('示例导航', 'demo-rail-items');
      const readout = demoStatus('工作台');
      bar.id = uniqueId();
      const toggle = demoButton('展开导航', () => {
        const open = layout.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? '收起导航' : '展开导航';
      });
      const choices = [['⌂', '工作台'], ['▤', '资料库'], ['◈', '收藏夹']];
      const buttons = choices.map(([mark, label], index) => {
        const button = demoButton('', () => {
          readout.textContent = label;
          buttons.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
        });
        const sign = node('span', '', mark);
        sign.setAttribute('aria-hidden', 'true');
        button.append(sign, node('span', 'demo-rail-label', label));
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(index === 0));
        return button;
      });
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', bar.id);
      bar.append(...buttons);
      layout.append(bar, readout);
      stage.append(layout, toggle);
    },
    breadcrumbs(stage) {
      const trail = demoGroup('示例路径', 'demo-breadcrumbs');
      const readout = demoStatus();
      const labels = ['首页', '素材', '图标库'];
      const crumbs = labels.map((label, index) => demoButton(label, () => select(index)));
      const reset = demoButton('恢复完整路径', () => { select(2); crumbs[2].focus(); });
      function select(index) {
        crumbs.forEach((crumb, i) => {
          crumb.hidden = i > index;
          if (index === i) crumb.setAttribute('aria-current', 'page');
          else crumb.removeAttribute('aria-current');
        });
        reset.disabled = index === 2;
        readout.textContent = `当前位置：${labels[index]}`;
      }
      trail.append(...crumbs);
      stage.append(trail, readout, reset);
      select(2);
    },
    palette(stage) {
      const pane = node('div', 'demo-pane');
      const field = node('input', 'demo-field');
      const options = node('div', 'demo-command-list');
      const status = demoStatus();
      const commands = ['新建项目', '查找文件', '导出报告'];
      field.type = 'search';
      field.placeholder = '搜索命令';
      field.setAttribute('aria-label', '筛选示例命令');
      pane.id = uniqueId();
      pane.hidden = true;
      const trigger = demoButton('打开命令面板', () => pane.hidden ? open() : close());
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', pane.id);
      function close() {
        pane.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }
      function open() {
        field.value = '';
        filterCommands();
        pane.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        field.focus();
      }
      function filterCommands() {
        const found = commands.filter((command) => command.includes(field.value.trim()));
        options.replaceChildren(...found.map((command) => demoButton(command, () => { status.textContent = `已运行：${command}`; close(); })));
        if (!found.length) options.append(node('p', 'demo-status', '未找到命令'));
      }
      field.addEventListener('input', filterCommands);
      pane.addEventListener('keydown', (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
        const choices = [field, ...options.querySelectorAll('button')];
        const index = choices.indexOf(document.activeElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          choices[(index + (event.key === 'ArrowDown' ? 1 : choices.length - 1)) % choices.length].focus();
        }
        if (event.key === 'Enter' && event.target === field) options.querySelector('button')?.click();
      });
      pane.append(field, options);
      stage.append(trigger, pane, status);
    },
    menu(stage) {
      const pane = demoGroup('快捷入口', 'demo-pane');
      pane.id = uniqueId();
      pane.hidden = true;
      const status = demoStatus('选择一个入口');
      const trigger = demoButton('快捷入口', () => setOpen(pane.hidden));
      trigger.append(icon('chevron'));
      trigger.setAttribute('aria-controls', pane.id);
      function setOpen(open) {
        pane.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
      }
      for (const label of ['最近项目', '我的模板', '归档']) {
        pane.append(demoButton(label, () => { status.textContent = `已切换：${label}`; setOpen(false); trigger.focus(); }));
      }
      stage.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || pane.hidden) return;
        event.preventDefault(); event.stopPropagation(); setOpen(false); trigger.focus();
      });
      stage.append(trigger, pane, status);
      setOpen(false);
    },
    pagination(stage) {
      const controls = demoGroup('选择页码');
      const count = 4;
      let pageNumber = 1;
      const readout = demoStatus();
      const prev = demoButton('‹', () => select(pageNumber - 1));
      prev.setAttribute('aria-label', '上一页');
      const next = demoButton('›', () => select(pageNumber + 1));
      next.setAttribute('aria-label', '下一页');
      const buttons = Array.from({ length: count }, (_, i) => demoButton(String(i + 1), () => select(i + 1)));
      function select(index) {
        pageNumber = index;
        buttons.forEach((button, i) => {
          if (index === i + 1) button.setAttribute('aria-current', 'page');
          else button.removeAttribute('aria-current');
        });
        prev.disabled = index === 1;
        next.disabled = index === count;
        readout.textContent = `第 ${index} 页 / 共 ${count} 页`;
      }
      controls.append(prev, ...buttons, next);
      stage.append(controls, readout);
      select(1);
    },
    stepper(stage) {
      const labels = ['资料', '确认', '完成'];
      const progress = node('ol', 'demo-steps');
      const items = labels.map((label) => node('li', '', label));
      const note = demoStatus();
      let current = 0;
      const back = demoButton('上一步', () => select(current - 1));
      const next = demoButton('下一步', () => select(current + 1), 'demo-primary');
      function select(index) {
        current = index;
        items.forEach((item, i) => {
          item.classList.toggle('is-done', i < index);
          if (i === index) item.setAttribute('aria-current', 'step');
          else item.removeAttribute('aria-current');
        });
        note.textContent = `第 ${index + 1} 步：${labels[index]}`;
        back.disabled = index === 0;
        next.disabled = index === labels.length - 1;
      }
      progress.append(...items);
      stage.append(progress, demoRow(back, next), note);
      select(0);
    },
  };

  const surfaceDemos = {
    glass(stage) {
      const scene = node('div', 'demo-glass-scene is-frosted');
      const pane = node('div', 'demo-glass-pane');
      const trigger = demoButton('磨砂已开启', () => {
        const active = scene.classList.toggle('is-frosted');
        trigger.textContent = active ? '磨砂已开启' : '磨砂已关闭';
        trigger.setAttribute('aria-pressed', String(active));
      });
      trigger.setAttribute('aria-pressed', 'true');
      pane.append(node('strong', '', '透光面板'), node('span', '', '材质对照'));
      scene.append(pane);
      stage.append(scene, trigger);
    },
    spotlight(stage) {
      const card = demoButton('光照样本', () => card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true')), 'demo-surface-block');
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--spot-x');
        card.style.removeProperty('--spot-y');
      });
      stage.append(card);
    },
    stack(stage) {
      const deck = node('div', 'demo-deck');
      const labels = ['排版笔记', '交互草图', '研究记录'];
      const layers = labels.map((label, index) => {
        const layer = node('div', 'demo-deck-card', label);
        layer.dataset.layer = index;
        return layer;
      });
      let active = 0;
      const status = demoStatus(labels[active]);
      const next = demoButton('下一张', () => {
        active = (active + 1) % labels.length;
        layers.forEach((layer, index) => layer.dataset.layer = (index - active + labels.length) % labels.length);
        status.textContent = labels[active];
      });
      deck.setAttribute('aria-hidden', 'true');
      deck.append(...layers);
      stage.append(deck, next, status);
    },
    flip(stage) {
      const flip = demoButton('', () => {
        const back = flip.classList.toggle('is-flipped');
        flip.setAttribute('aria-pressed', String(back));
        flip.setAttribute('aria-label', `当前${back ? '背面' : '正面'}，翻转卡片`);
      }, 'demo-flip');
      const inner = node('span', 'demo-flip-inner');
      inner.setAttribute('aria-hidden', 'true');
      inner.append(node('span', 'demo-flip-front', 'A · 正面'), node('span', 'demo-flip-back', 'B · 背面'));
      flip.setAttribute('aria-pressed', 'false');
      flip.setAttribute('aria-label', '当前正面，翻转卡片');
      flip.append(inner);
      stage.append(flip);
    },
    lift(stage) {
      const block = demoButton('升起卡片', () => {
        const lifted = block.classList.toggle('is-lifted');
        block.setAttribute('aria-pressed', String(lifted));
        block.textContent = lifted ? '已固定在上层' : '升起卡片';
      }, 'demo-surface-block demo-lift');
      block.setAttribute('aria-pressed', 'false');
      stage.append(block);
    },
    expand(stage) {
      const panel = node('details', 'demo-disclosure');
      const summary = node('summary', '', '配送详情');
      summary.append(icon('chevron'));
      panel.append(summary, node('p', '', '预计周四送达 · 运费 ¥12'));
      stage.append(panel);
    },
    compare(stage) {
      const compare = node('div', 'demo-mask');
      const before = node('span', 'demo-mask-before', '原稿');
      const after = node('span', 'demo-mask-after', '改版');
      compare.setAttribute('aria-hidden', 'true');
      compare.append(before, after, node('span', 'demo-mask-line'));
      stage.append(compare, demoRange('原稿占比', 0, 100, 54, (value) => compare.style.setProperty('--mask', `${value}%`), '%'));
    },
  };

  const feedbackDemos = {
    toast(stage) {
      let timeout;
      const box = node('div', 'demo-notice');
      const status = demoStatus();
      const dismiss = demoButton('', () => hide(true), 'demo-icon-button');
      dismiss.setAttribute('aria-label', '关闭提示');
      dismiss.append(icon('close'));
      dismiss.hidden = true;
      const trigger = demoButton('保存草稿', () => {
        clearTimeout(timeout);
        status.textContent = '草稿已保存';
        dismiss.hidden = false;
        box.classList.add('is-visible');
        playMotion(box, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 180);
        timeout = setTimeout(() => hide(false), 5000);
      }, 'demo-primary');
      function hide(restore) {
        if (!restore && document.activeElement === dismiss) return;
        clearTimeout(timeout);
        box.classList.remove('is-visible');
        status.textContent = '';
        dismiss.hidden = true;
        if (restore) trigger.focus();
      }
      box.append(status, dismiss);
      stage.append(trigger, box);
      return () => clearTimeout(timeout);
    },
    copy(stage) {
      const field = node('input', 'demo-field');
      field.value = 'SimpUI';
      field.readOnly = true;
      field.setAttribute('aria-label', '待复制的示例文本');
      const status = demoStatus('示例文本');
      const copy = demoButton('复制', async () => {
        try {
          await navigator.clipboard.writeText(field.value);
          status.textContent = '已复制';
        } catch {
          field.focus();
          field.select();
          status.textContent = '已选中文字，请手动复制';
        }
      });
      stage.append(demoRow(field, copy), status);
    },
    validation(stage) {
      const form = node('form', 'demo-form');
      form.noValidate = true;
      const label = node('label', '', '收件人邮箱');
      const field = node('input', 'demo-field');
      const status = demoStatus('输入地址后验证格式');
      field.id = uniqueId();
      status.id = uniqueId();
      label.htmlFor = field.id;
      field.type = 'email';
      field.required = true;
      field.autocomplete = 'off';
      field.placeholder = 'name@example.com';
      field.setAttribute('aria-describedby', status.id);
      const submit = demoButton('验证', null, 'demo-primary');
      submit.type = 'submit';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const valid = field.validity.valid;
        field.setAttribute('aria-invalid', String(!valid));
        status.dataset.state = valid ? 'valid' : 'error';
        status.textContent = valid ? '地址格式正确' : field.validity.valueMissing ? '请输入邮箱地址' : '请使用 name@example.com 格式';
      });
      form.append(label, demoRow(field, submit), status);
      stage.append(form);
    },
    skeleton(stage) {
      let timeout;
      const content = node('div', 'demo-loading-card');
      const shape = node('div', 'demo-loading-frame');
      const summary = node('div', 'demo-loading-text');
      const ready = node('strong', '', '样式研究');
      const description = node('small', '', '12 条笔记 · 今天更新');
      const status = demoStatus('内容已加载');
      const replay = demoButton('重播加载', () => {
        clearTimeout(timeout);
        setBusy(true);
        timeout = setTimeout(() => setBusy(false), 1050);
      });
      function setBusy(busy) {
        content.classList.toggle('is-loading', busy);
        content.setAttribute('aria-busy', String(busy));
        status.textContent = busy ? '加载中…' : '内容已加载';
      }
      summary.append(ready, description);
      content.append(shape, summary);
      stage.append(content, demoRow(replay, status));
      return () => clearTimeout(timeout);
    },
    progress(stage) {
      const meter = node('div', 'demo-meter');
      const radius = 32;
      const length = 2 * Math.PI * radius;
      const svg = svgNode('svg', { viewBox: '0 0 80 80', 'aria-hidden': 'true' });
      const attrs = { cx: 40, cy: 40, r: radius, fill: 'none', 'stroke-width': 7 };
      const fill = svgNode('circle', { ...attrs, class: 'demo-ring-progress', 'stroke-dasharray': length });
      svg.append(svgNode('circle', { ...attrs, class: 'demo-ring-track' }), fill);
      const readout = node('span', 'demo-number');
      meter.setAttribute('aria-hidden', 'true');
      meter.append(svg, readout);
      stage.append(meter, demoRange('完成进度', 0, 100, 42, (value) => {
        readout.textContent = `${value}%`;
        fill.setAttribute('stroke-dashoffset', length * (1 - value / 100));
      }, '%'));
    },
    tooltip(stage) {
      const wrap = node('div', 'demo-tooltip-anchor');
      const tip = node('span', 'demo-tooltip', '趋势以最近七天为基准');
      tip.id = uniqueId();
      tip.setAttribute('role', 'tooltip');
      const trigger = demoButton('趋势说明', () => {
        wrap.classList.remove('is-dismissed');
        wrap.classList.toggle('is-pinned');
      });
      trigger.setAttribute('aria-describedby', tip.id);
      trigger.addEventListener('focus', () => wrap.classList.remove('is-dismissed'));
      trigger.addEventListener('blur', () => wrap.classList.remove('is-pinned'));
      trigger.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (!wrap.classList.contains('is-dismissed')) {
          event.preventDefault(); event.stopPropagation();
          wrap.classList.add('is-dismissed');
          wrap.classList.remove('is-pinned');
        }
      });
      wrap.append(tip, trigger);
      stage.append(wrap);
    },
    undo(stage) {
      const status = demoStatus('交互草图');
      const toggle = demoButton('移除', () => setRemoved(!removed));
      const bar = demoRow(status, toggle);
      bar.classList.add('demo-inline-notice');
      let removed = false;
      function setRemoved(value) {
        removed = value;
        bar.classList.toggle('is-removed', value);
        status.textContent = value ? '已移除交互草图' : '交互草图';
        toggle.textContent = value ? '撤销' : '移除';
      }
      stage.append(bar);
    },
  };

  const controlDemos = {
    switch(stage) {
      const label = node('label', 'demo-switch');
      const field = node('input', 'sr-only');
      field.type = 'checkbox';
      field.setAttribute('role', 'switch');
      field.checked = true;
      const knob = node('span', 'demo-knob');
      knob.setAttribute('aria-hidden', 'true');
      label.append(node('span', '', '桌面通知'), field, knob);
      stage.append(label);
    },
    slider(stage) {
      const fill = node('div', 'demo-linear-fill');
      const track = node('div', 'demo-linear-track');
      track.setAttribute('aria-hidden', 'true');
      track.append(fill);
      stage.append(track, demoRange('音量', 0, 100, 62, (value) => fill.style.transform = `scaleX(${value / 100})`, '%'));
    },
    segments(stage) {
      const status = demoStatus();
      const values = ['所有项目 · 12', '正在进行 · 7', '已归档 · 5'];
      stage.append(demoChoices('项目筛选', ['全部', '进行中', '归档'], (index) => status.textContent = values[index], 0, 'demo-segments'), status);
    },
    stepper(stage) {
      let quantity = 1;
      const readout = demoStatus('1');
      readout.classList.add('demo-number');
      const decrement = demoButton('−', () => update(quantity - 1));
      const increment = demoButton('+', () => update(quantity + 1));
      decrement.setAttribute('aria-label', '减少数量');
      increment.setAttribute('aria-label', '增加数量');
      function update(value) {
        quantity = value;
        readout.textContent = String(value);
        decrement.disabled = value === 0;
        increment.disabled = value === 9;
      }
      const row = demoGroup('数量');
      row.append(decrement, readout, increment);
      stage.append(row);
    },
    chips(stage) {
      const options = ['界面', '动效', '插图'];
      const selected = new Set([0]);
      const group = demoGroup('选择标签', 'demo-chips');
      const status = demoStatus();
      const buttons = options.map((option, index) => demoButton(option, () => {
        if (selected.has(index)) selected.delete(index);
        else selected.add(index);
        update();
      }));
      function update() {
        buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(selected.has(index))));
        status.textContent = `${selected.size} 个标签已选`;
      }
      group.append(...buttons);
      stage.append(group, status);
      update();
    },
    rating(stage) {
      const status = demoStatus();
      const group = demoGroup('星级评价', 'demo-stars');
      const buttons = Array.from({ length: 5 }, (_, i) => {
        const button = demoButton('★', () => select(i + 1));
        button.setAttribute('aria-label', `${i + 1} 星`);
        return button;
      });
      function select(score) {
        buttons.forEach((button, i) => {
          button.classList.toggle('is-filled', i < score);
          button.setAttribute('aria-pressed', String(i + 1 === score));
        });
        status.textContent = `评分 ${score} / 5`;
      }
      group.append(...buttons);
      stage.append(group, status);
      select(3);
    },
    reveal(stage) {
      const field = node('input', 'demo-field');
      field.type = 'password';
      field.value = 'demo-pattern';
      field.readOnly = true;
      field.setAttribute('aria-label', '示例密码');
      const button = demoButton('显示', () => {
        const shown = field.type === 'password';
        field.type = shown ? 'text' : 'password';
        button.textContent = shown ? '隐藏' : '显示';
        button.setAttribute('aria-label', `${button.textContent}示例密码`);
      });
      button.setAttribute('aria-label', '显示示例密码');
      stage.append(demoRow(field, button));
    },
  };

  const dataDemos = {
    bars(stage) {
      const values = [38, 63, 47, 78, 56];
      const chart = demoGroup('本周项目访问量', 'demo-bars');
      const status = demoStatus();
      const bars = values.map((value, i) => {
        const button = demoButton('', () => select(i));
        button.setAttribute('aria-label', `周${'一二三四五'[i]}，${value} 次`);
        const bar = node('span', 'demo-bar-fill');
        bar.style.setProperty('--bar', `${value}%`);
        button.append(bar, node('span', 'demo-chart-label', '一二三四五'[i]));
        return button;
      });
      function select(index) {
        bars.forEach((bar, i) => bar.setAttribute('aria-pressed', String(i === index)));
        status.textContent = `周${'一二三四五'[index]} · ${values[index]} 次访问`;
      }
      chart.append(...bars);
      stage.append(chart, status);
      select(3);
    },
    sparkline(stage) {
      const values = [22, 38, 31, 54, 46, 61, 58];
      const positions = values.map((value, i) => [8 + i * 32, 70 - value]);
      const svg = svgNode('svg', { class: 'demo-sparkline', viewBox: '0 0 208 58', 'aria-hidden': 'true' });
      const line = svgNode('polyline', { points: positions.map((point) => point.join(',')).join(' '), fill: 'none' });
      const cursor = svgNode('circle', { r: 4 });
      const status = demoStatus();
      const range = demoRange('趋势数据点', 1, values.length, 4, (value) => {
        const index = value - 1;
        cursor.setAttribute('cx', positions[index][0]);
        cursor.setAttribute('cy', positions[index][1]);
        status.textContent = `第 ${value} 天 · ${values[index]} 次浏览`;
      });
      svg.append(line, cursor);
      stage.append(svg, range, status);
    },
    table(stage) {
      const table = node('table', 'demo-table');
      const rows = [['目录改版', 18], ['交互研究', 32], ['组件维护', 24]];
      const line = node('tr');
      const headings = ['项目', '记录'];
      const header = node('thead');
      const body = node('tbody');
      let column = -1;
      let direction = 1;
      const headers = headings.map((heading, i) => {
        const th = node('th');
        th.scope = 'col';
        const trigger = demoButton(heading, () => {
          direction = column === i ? -direction : 1;
          column = i;
          render();
        });
        th.append(trigger);
        return th;
      });
      function render() {
        const items = column < 0 ? rows : [...rows].sort((a, b) => direction * collator.compare(a[column], b[column]));
        headers.forEach((th, i) => {
          if (column === i) th.setAttribute('aria-sort', direction > 0 ? 'ascending' : 'descending');
          else th.removeAttribute('aria-sort');
          th.firstChild.textContent = headings[i] + (column === i ? direction > 0 ? ' ↑' : ' ↓' : '');
        });
        body.replaceChildren(...items.map(([name, count]) => {
          const row = node('tr');
          row.append(node('td', '', name), node('td', 'demo-number', String(count)));
          return row;
        }));
      }
      line.append(...headers);
      header.append(line);
      table.append(header, body);
      stage.append(table);
      render();
    },
    heatmap(stage) {
      const cells = demoGroup('两周活动频率', 'demo-heatmap');
      const values = [0, 3, 5, 1, 0, 4, 6, 2, 4, 0, 3, 5, 4, 2];
      const label = (index) => `6 月 ${index + 1} 日 · ${values[index]} 次活动`;
      const status = demoStatus();
      const tiles = values.map((value, index) => {
        const tile = demoButton('', () => select(index));
        tile.setAttribute('aria-label', label(index));
        tile.style.setProperty('--heat', `${12 + value * 11}%`);
        return tile;
      });
      function select(index) {
        tiles.forEach((tile, i) => tile.setAttribute('aria-pressed', String(index === i)));
        status.textContent = label(index);
      }
      cells.append(...tiles);
      stage.append(cells, status);
      select(6);
    },
    counter(stage) {
      let value = 1248;
      let target = value;
      let frame;
      const readout = node('strong', 'demo-counter demo-number', fmt.format(value));
      readout.setAttribute('aria-hidden', 'true');
      const status = demoStatus('总计 1,248');
      const button = demoButton('增加 128', () => {
        cancelAnimationFrame(frame);
        const start = value;
        const startedAt = performance.now();
        target += 128;
        status.textContent = `总计 ${fmt.format(target)}`;
        function tick(time) {
          const progress = reduce.matches ? 1 : Math.min(Math.max(0, time - startedAt) / 400, 1);
          value = Math.round(start + (target - start) * (1 - (1 - progress) ** 3));
          readout.textContent = fmt.format(value);
          if (progress < 1) frame = requestAnimationFrame(tick);
        }
        if (reduce.matches) tick(startedAt);
        else frame = requestAnimationFrame(tick);
      });
      status.classList.add('sr-only');
      stage.append(readout, button, status);
      return () => cancelAnimationFrame(frame);
    },
    donut(stage) {
      const ring = node('div', 'demo-donut');
      const value = node('strong', 'demo-number');
      ring.setAttribute('aria-hidden', 'true');
      ring.append(value);
      const labels = ['直接访问', '搜索', '推荐'];
      const shares = [48, 34, 18];
      const status = demoStatus();
      const choices = demoChoices('访问来源', labels, (index) => {
        ring.dataset.segment = index;
        value.textContent = `${shares[index]}%`;
        status.textContent = `${labels[index]} · ${shares[index]}%`;
      }, 0, 'demo-legend');
      stage.append(demoRow(ring, choices), status);
    },
    timeline(stage) {
      const events = ['09:12 · 创建项目', '11:40 · 更新草稿', '14:25 · 发布预览'];
      const details = ['宋宁创建了界面研究。', '林安补充了 3 条布局笔记。', '团队成员可查看第 2 版。'];
      const status = demoStatus();
      stage.append(demoChoices('项目时间线', events, (index) => status.textContent = details[index], 0, 'demo-timeline'), status);
    },
  };

  const motionDemos = {
    spring(stage) {
      const status = demoStatus('等待按下');
      let presses = 0;
      let playback;
      const trigger = demoButton('试试回弹', () => {
        playback?.cancel();
        playback = playMotion(trigger, [{ transform: 'scale(.9)' }, { transform: 'scale(1.09)', offset: .45 }, { transform: 'scale(.985)', offset: .72 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
        status.textContent = `已触发 ${++presses} 次`;
      }, 'demo-primary demo-spring');
      stage.append(trigger, status);
    },
    stagger(stage) {
      const stack = node('div', 'demo-stagger');
      const names = ['研究笔记', '交互草图', '发布记录'];
      const rows = names.map((name) => node('span', '', name));
      stack.append(...rows);
      const status = demoStatus();
      let runs = 0;
      const trigger = demoButton('重播入场', () => {
        rows.forEach((row, i) => {
          row.getAnimations?.().forEach((animation) => animation.cancel());
          playMotion(row, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { delay: i * 80, duration: 230, fill: 'backwards', easing: 'ease-out' });
        });
        status.textContent = `已重播 ${++runs} 次`;
      });
      status.classList.add('sr-only');
      stage.append(stack, trigger, status);
    },
    magnetic(stage) {
      const zone = node('div', 'demo-magnetic-zone');
      const status = demoStatus('靠近按钮查看吸附');
      const button = demoButton('磁吸按钮', () => {
        status.textContent = '已按下磁吸按钮';
        playMotion(button, [{ scale: '.95' }, { scale: '1' }], 180);
      }, 'demo-primary demo-magnet');
      zone.addEventListener('pointermove', (event) => {
        if (reduce.matches || event.pointerType === 'touch') return;
        const rect = zone.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        const near = Math.hypot(x, y) <= 68;
        button.style.translate = near ? `${x * .26}px ${y * .26}px` : '';
      });
      zone.addEventListener('pointerleave', () => button.style.translate = '');
      zone.append(button);
      stage.append(zone, status);
    },
    shared(stage) {
      const layout = node('div', 'demo-shared');
      const token = node('div', 'demo-shared-token', 'A');
      token.setAttribute('aria-hidden', 'true');
      layout.append(token);
      const readout = demoStatus('列表布局');
      let active;
      const button = demoButton('切换布局', () => {
        const first = token.getBoundingClientRect();
        active?.cancel();
        const open = layout.classList.toggle('is-expanded');
        button.setAttribute('aria-pressed', String(open));
        readout.textContent = open ? '详情布局' : '列表布局';
        const last = token.getBoundingClientRect();
        if (last.width && last.height) active = playMotion(token, [
          { transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${first.width / last.width}, ${first.height / last.height})` },
          { transform: 'none' },
        ], { duration: 330, easing: 'cubic-bezier(.2,.75,.3,1)' });
      });
      button.setAttribute('aria-pressed', 'false');
      stage.append(layout, demoRow(button, readout));
    },
    orbit(stage) {
      const orbit = node('div', 'demo-orbit');
      orbit.setAttribute('aria-hidden', 'true');
      const arm = node('div', 'demo-orbit-arm');
      arm.append(node('i'));
      orbit.append(arm);
      const status = demoStatus();
      let angle = 0;
      const button = demoButton('播放环绕', () => {
        if (reduce.matches) {
          angle = (angle + 90) % 360;
          arm.style.transform = `rotate(${angle}deg)`;
          status.textContent = `当前位置 ${angle}°`;
        } else {
          const playing = orbit.classList.toggle('is-playing');
          button.setAttribute('aria-pressed', String(playing));
          button.textContent = playing ? '暂停环绕' : '播放环绕';
          status.textContent = playing ? '正在环绕' : '已暂停';
        }
      });
      function preferenceChanged() {
        orbit.classList.remove('is-playing');
        arm.style.transform = '';
        angle = 0;
        if (reduce.matches) button.removeAttribute('aria-pressed');
        else button.setAttribute('aria-pressed', 'false');
        button.textContent = reduce.matches ? '移动一步' : '播放环绕';
      }
      preferenceChanged();
      reduce.addEventListener('change', preferenceChanged);
      status.classList.add('sr-only');
      stage.append(orbit, button, status);
      return () => reduce.removeEventListener('change', preferenceChanged);
    },
    ripple(stage) {
      const status = demoStatus();
      status.classList.add('sr-only');
      let presses = 0;
      const pad = demoButton('在此按下', (event) => {
        const rect = pad.getBoundingClientRect();
        status.textContent = `已触发 ${++presses} 次`;
        if (reduce.matches) {
          pad.textContent = `已按下 · ${presses}`;
          return;
        }
        const wave = node('span', 'demo-ripple-wave');
        wave.setAttribute('aria-hidden', 'true');
        wave.style.left = `${event.detail ? event.clientX - rect.left : rect.width / 2}px`;
        wave.style.top = `${event.detail ? event.clientY - rect.top : rect.height / 2}px`;
        pad.append(wave);
        const animation = playMotion(wave, [{ transform: 'translate(-50%, -50%) scale(0)', opacity: .8 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }], 450);
        if (animation) animation.onfinish = () => wave.remove();
        else wave.remove();
      }, 'demo-ripple-pad');
      stage.append(pad, status);
    },
    parallax(stage) {
      const scene = node('div', 'demo-parallax');
      scene.setAttribute('aria-hidden', 'true');
      ['远景', '中景', '近景'].forEach((label, index) => scene.append(node('span', `demo-plane plane-${index}`, label)));
      const adjust = (value) => scene.style.setProperty('--offset', `${value}px`);
      scene.addEventListener('pointermove', (event) => {
        if (reduce.matches || event.pointerType === 'touch' || !range.firstChild) return;
        const rect = scene.getBoundingClientRect();
        adjust((event.clientX - rect.left - rect.width / 2) / 5);
      });
      scene.addEventListener('pointerleave', () => adjust(Number($('input', range).value)));
      const range = demoRange('图层偏移', -22, 22, 0, adjust, 'px');
      stage.append(scene, range);
    },
  };

  function visualDemo(label, min, max, initial, unit = '') {
    return (stage) => {
      const swatch = node('div', 'demo-visual-swatch');
      swatch.setAttribute('aria-hidden', 'true');
      swatch.append(node('span'));
      stage.append(swatch, demoRange(label, min, max, initial, (value) => {
        swatch.style.setProperty('--sample', value);
      }, unit));
    };
  }

  const coreMounters = {
    navigation: navDemos, surfaces: surfaceDemos, feedback: feedbackDemos, controls: controlDemos, data: dataDemos, motion: motionDemos,
    visual: {
      aurora: visualDemo('混合程度', 0, 100, 54, '%'), dots: visualDemo('点阵间距', 8, 24, 14, 'px'),
      grid: visualDemo('网格倾角', 0, 62, 38, '°'), grain: visualDemo('颗粒强度', 0, 100, 42, '%'),
      conic: visualDemo('高光角度', 0, 360, 40, '°'), waves: visualDemo('色带偏移', -40, 40, 0, 'px'),
      rings: visualDemo('右圆圆心', 30, 75, 58, '%'),
    },
  };

  function cycleDrawerTab(event) {
    const active = document.activeElement;
    const scope = active?.closest('dialog:modal') || $('dialog:modal', dialog) || dialog;
    const stops = [...scope.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')].filter((element) =>
      element.tabIndex >= 0 && !element.matches(':disabled') &&
      !element.closest('[inert], details:not([open]) > :not(summary)') &&
      element.getClientRects().length && getComputedStyle(element).visibility === 'visible'
    );
    if (!stops.length) return;
    const [first, last] = [stops[0], stops.at(-1)];
    if (active !== scope && active !== (event.shiftKey ? first : last) && scope.contains(active)) return;
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }

  function setupInteractions() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', () => syncRoute());
    $('#detail-close').addEventListener('click', closeSample);
    $('#detail-reset').addEventListener('click', () => {
      if (!drawerEntry) return;
      drawerCleanup();
      drawerCleanup = mountDrawerDemo(drawerEntry);
    });
    dialog.addEventListener('cancel', (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      closeSample();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeSample();
    });
    $('.skip-link').addEventListener('click', (event) => {
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start' });
    });
    $('#go-top').addEventListener('click', () => {
      window.scrollTo(0, 0);
      currentHeading().focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (dialog.open) {
        if (event.key === 'Tab') cycleDrawerTab(event);
        return;
      }
      const activeSearch = inPageSearch;
      if (event.key === 'Escape' && event.target === activeSearch && activeSearch.value) {
        event.preventDefault();
        activeSearch.value = '';
        activeSearch.dispatchEvent(new Event('input'));
      }
      if (event.key !== '/' || !activeSearch || event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      activeSearch.focus();
      if (activeSearch.value) activeSearch.select();
    });
  }

  function applyMotionPreference() { root.dataset.motion = reduce.matches ? 'reduced' : 'full'; }
  applyMotionPreference();
  reduce.addEventListener('change', applyMotionPreference);
  setupTheme();
  setupInteractions();
  syncRoute(true);
})();
