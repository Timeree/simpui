(() => {
  'use strict';

  const groups = [
    { id: 'platform', name: 'Platforms', nameZh: '平台设计', descriptionZh: '从手机、桌面到可穿戴设备，理解不同平台的交互习惯。' },
    { id: 'system', name: 'Design Systems', nameZh: '产品设计系统', descriptionZh: '比较真实产品如何组织控件、信息密度和操作反馈。' },
    { id: 'visual', name: 'Visual Languages', nameZh: '视觉流派', descriptionZh: '从排版、几何和材质出发，观察同一界面的不同表达。' }
  ];

  const families = {
    navigation: ['Navigation', '导航', '切换三个页面，观察当前项如何表达。', 'Switch between three sections to inspect the active state.'],
    controls: ['Controls', '控件', '操作控件，观察默认、焦点和选中状态。', 'Use the control to inspect default, focus and selected states.'],
    surface: ['Views', '视图', '选择一个项目，观察层级、间距和选中反馈。', 'Select a project to inspect hierarchy, spacing and selection.'],
    feedback: ['Feedback', '反馈', '触发并关闭反馈，观察信息出现的位置和恢复路径。', 'Trigger and dismiss feedback to inspect placement and recovery.'],
    motion: ['Motion', '动效', '切换状态，观察过渡的速度、幅度和节奏。', 'Change the state to inspect the speed, distance and rhythm.'],
    tokens: ['Foundations', '底层细节', '查看示例色板、边角和节奏，复制当前预览的 CSS 令牌。', 'Inspect the palette, geometry and timing, then copy the example tokens.']
  };

  const tokensPattern = {
    variant: 'tokens', name: 'Design Tokens', nameZh: '设计令牌',
    techniqueZh: '将原始色值映射为背景、表面、文字和强调等语义角色，再为组件定义圆角、间距和动效令牌。这里显示当前示例的实际值，不等同于官方规范。',
    tags: ['tokens', 'spacing', 'typography', 'palette', 'contrast', '焦点', '圆角', '密度', '字阶', '色板']
  };

  const styles = window.SIMPUI_STYLE_PACKS ?? [];
  const foundationSamples = window.SIMPUI_FOUNDATION_SAMPLES ?? [];
  const foundationByKey = new Map(foundationSamples.map(sample => [sample.key, sample]));
  const styleById = new Map(styles.map(style => [style.id, style]));
  const entries = styles.flatMap(style => [
    ...Object.entries(style.patterns), ['tokens', tokensPattern], ...foundationSamples.map(sample => [sample.key, sample])
  ].map(([key, pattern]) => {
    const [category, categoryZh, descriptionZh, description] = families[key] ?? ['Foundations', '底层细节', '查看这套风格的基础规则。', 'Inspect the foundations of this style.'];
    const variant = pattern.variant ?? key;
    return {
      id: `${style.id}-${key}`, styleId: style.id, name: pattern.name, nameZh: pattern.nameZh,
      category, categoryZh, description: pattern.description || description, descriptionZh: pattern.descriptionZh || descriptionZh,
      technique: pattern.technique || pattern.techniqueZh, techniqueZh: pattern.techniqueZh,
      tags: [...new Set([style.name, style.nameZh, key, variant, ...(pattern.tags ?? [])])],
      difficulty: key === 'motion' || key === 'feedback' ? 'Intermediate' : 'Beginner',
      demo: { type: 'style-lab', variant }, mount: mountEntry, patternKey: key
    };
  }));
  const entryById = new Map(entries.map(entry => [entry.id, entry]));
  const sections = [
    { title: '概要', detail: '3 个进行中的项目', icon: 'home', level: '72%' },
    { title: '事项', detail: '2 项待处理', icon: 'list', level: '44%' },
    { title: '设置', detail: '偏好设置已同步', icon: 'settings', level: '100%' }
  ];
  const projects = [
    { title: '界面研究', meta: '3 项记录', icon: 'layers' },
    { title: '动效实验', meta: '5 项记录', icon: 'wave' },
    { title: '版式草图', meta: '2 项记录', icon: 'layout' }
  ];
  const paths = {
    home: 'm3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6',
    list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    settings: 'M4 7h16M4 17h16m-11-3v6m6-16v6',
    layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
    wave: 'M3 12h4l3-7 4 14 3-7h4',
    layout: 'M4 5h16v14H4zM4 9h16M10 9v10',
    check: 'm5 12 4 4L19 6',
    close: 'm6 6 12 12M6 18 18 6',
    studio: 'M4 8.5 12 4l8 4.5-8 4.5-8-4.5Zm4 2.3v4.4l8 4.5v-8.9M4 13l4 2.2m8 0 4-2.2',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9m-8 12a2 2 0 0 0 4 0'
  };
  const svgNS = 'http://www.w3.org/2000/svg';
  let serial = 0;

  function el(tag, className = '', text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name, className = 'sl-icon') {
    const svg = document.createElementNS(svgNS, 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', class: className, 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(key, value);
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  }

  function button(text, className = 'sl-button') {
    const node = el('button', className, text);
    node.type = 'button';
    return node;
  }

  function status(className, text = '') {
    const node = el('span', className, text);
    node.setAttribute('role', 'status');
    return node;
  }

  function createStage(style, mode, pattern, variant, reducedMotion) {
    const stage = el('div', mode === 'portrait' ? 'style-lab sl-portrait' : 'style-lab sl-sample');
    Object.assign(stage.dataset, { style: style.id, mode, pattern, variant, reduced: Boolean(reducedMotion) });
    return stage;
  }

  function mountPreview(root, style) {
    if (!style || !root) return;
    const variant = style.patterns.navigation.variant;
    const stage = createStage(style, 'portrait', 'navigation', variant, false);
    stage.setAttribute('aria-hidden', 'true');
    const frame = el('div', 'sl-window');
    const appbar = el('div', 'sl-appbar');
    const emblem = el('span', 'sl-emblem');
    emblem.append(icon('studio'));
    appbar.append(emblem, el('strong', 'sl-title', '工作台'), el('span', 'sl-subtitle', 'Workspace'), el('i', 'sl-dot'));
    const flow = el('div', 'sl-portrait-flow');
    const nav = el('div', 'sl-nav');
    sections.forEach((section, index) => {
      const item = el('span', `sl-nav-item${index === 0 ? ' is-active' : ''}`);
      item.append(icon(section.icon), el('span', '', section.title));
      nav.append(item);
    });

    const body = el('div', 'sl-portrait-content');
    const tile = el('div', 'sl-card sl-portrait-card');
    tile.append(el('span', 'sl-portrait-caption', '今日进展'), el('strong', 'sl-portrait-number', '72%'));
    const spark = document.createElementNS(svgNS, 'svg');
    spark.setAttribute('viewBox', '0 0 92 32');
    spark.setAttribute('class', 'sl-spark');
    const rising = document.createElementNS(svgNS, 'path');
    rising.setAttribute('d', 'M2 28 21 21 38 24 56 10 71 14 90 3');
    spark.append(rising);
    tile.append(spark);
    const row = el('div', 'sl-portrait-row');
    const toggle = el('span', 'sl-toggle');
    toggle.setAttribute('aria-checked', 'true');
    toggle.append(el('span', 'sl-knob'));
    row.append(icon('bell'), el('span', '', '专注提醒'), toggle);
    body.append(tile, row);
    flow.append(nav, body);
    frame.append(appbar, flow);
    stage.append(frame);
    root.replaceChildren(stage);
  }

  function renderNavigation(stage) {
    const scope = `sl-nav-${++serial}`;
    const nav = el('div', 'sl-nav');
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', '工作台页面');
    const vertical = stage.dataset.variant === 'rail';
    if (vertical) nav.setAttribute('aria-orientation', 'vertical');
    const frame = el('div', 'sl-navigation');
    const views = el('div', 'sl-nav-views');
    const tabs = [];
    const panels = [];

    function select(index, focus = false) {
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.classList.toggle('is-active', active);
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute('aria-selected', String(active));
        panels[position].hidden = !active;
      });
      if (focus) tabs[index].focus();
    }

    sections.forEach((item, index) => {
      const tab = button('', 'sl-nav-item');
      tab.id = `${scope}-tab-${index}`;
      tab.setAttribute('role', 'tab');
      const panel = el('div', 'sl-card sl-nav-view');
      panel.id = `${scope}-panel-${index}`;
      panel.setAttribute('role', 'tabpanel');
      panel.tabIndex = 0;
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('aria-labelledby', tab.id);
      tab.append(icon(item.icon), el('span', '', item.title));
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
        const next = vertical ? 'ArrowDown' : 'ArrowRight';
        const keys = { [previous]: index - 1, [next]: index + 1, Home: 0, End: sections.length - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select((keys[event.key] + sections.length) % sections.length, true);
      });
      const labels = el('div', 'sl-nav-labels');
      labels.append(el('strong', '', item.title), el('span', 'sl-meta', item.detail));
      const marker = el('span', 'sl-emblem');
      marker.append(icon(item.icon));
      const meter = el('span', 'sl-mini-meter');
      meter.style.setProperty('--sl-fill', item.level);
      meter.setAttribute('aria-hidden', 'true');
      panel.append(marker, labels, meter);
      nav.append(tab);
      views.append(panel);
      tabs.push(tab);
      panels.push(panel);
    });
    select(0);
    frame.append(nav, views);
    stage.append(frame);
  }

  function renderControls(stage) {
    const variant = stage.dataset.variant;
    const row = el('div', `sl-card sl-control-row sl-control-row--${variant}`);
    const label = el('strong', '', variant === 'slider' ? '完成度' : variant === 'button' ? '今日计划' : '专注提醒');
    const value = status('sl-meta', variant === 'slider' ? '完成 45%' : variant === 'button' ? '未加入' : '已关闭');
    const body = el('div', 'sl-control-label');
    body.append(label, value);
    const marker = el('span', 'sl-emblem');
    marker.append(icon(variant === 'slider' ? 'wave' : variant === 'button' ? 'list' : 'bell'));
    row.append(marker, body);

    if (variant === 'checkbox' || variant === 'slider') {
      const input = el('input', variant === 'slider' ? 'sl-range' : 'sl-checkbox');
      input.type = variant === 'slider' ? 'range' : 'checkbox';
      input.setAttribute('aria-label', label.textContent);
      if (variant === 'slider') input.value = '45';
      input.addEventListener(variant === 'slider' ? 'input' : 'change', () => {
        value.textContent = variant === 'slider' ? `完成 ${input.value}%` : input.checked ? '已开启' : '已关闭';
      });
      row.append(input);
    } else {
      const isSwitch = variant === 'switch';
      const control = isSwitch ? button('', 'sl-toggle') : button('加入');
      const attribute = isSwitch ? 'aria-checked' : 'aria-pressed';
      if (isSwitch) {
        control.setAttribute('role', 'switch');
        control.setAttribute('aria-label', label.textContent);
        control.append(el('span', 'sl-knob'));
      } else control.setAttribute('aria-label', '加入今日计划');
      control.setAttribute(attribute, 'false');
      control.addEventListener('click', () => {
        const next = control.getAttribute(attribute) !== 'true';
        control.setAttribute(attribute, String(next));
        value.textContent = isSwitch ? (next ? '已开启' : '已关闭') : (next ? '已加入' : '未加入');
      });
      row.append(control);
    }
    stage.append(row);
  }

  function renderSurface(stage) {
    const variant = stage.dataset.variant;
    const panel = el('div', `sl-surface sl-surface--${variant}`);
    const items = el('div', 'sl-surface-items');
    const summary = status('sl-surface-summary', '选择项目');
    const choices = projects.map(item => {
      const control = button('', 'sl-card sl-surface-item');
      control.setAttribute('aria-pressed', 'false');
      const marker = el('span', 'sl-emblem');
      const labels = el('span', 'sl-surface-labels');
      marker.append(icon(item.icon));
      labels.append(el('strong', '', item.title), el('small', 'sl-meta', item.meta));
      control.append(marker, labels, icon('check', 'sl-icon sl-selected-mark'));
      control.addEventListener('click', () => {
        const wasSelected = control.getAttribute('aria-pressed') === 'true';
        choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === control && !wasSelected)));
        summary.textContent = wasSelected ? '选择项目' : `已选：${item.title}`;
      });
      return control;
    });
    items.append(...choices);
    panel.append(items, summary);
    stage.append(panel);
  }

  function dismissButton(label = '关闭反馈') {
    const close = button('', 'sl-dismiss');
    close.setAttribute('aria-label', label);
    close.append(icon('close'));
    return close;
  }

  function renderFeedback(stage) {
    const variant = stage.dataset.variant;
    if (variant === 'alert' || variant === 'sheet') return renderFeedbackDialog(stage, variant);

    const trigger = button('保存更改');
    const base = el('div', 'sl-feedback-base');
    const outcome = el('span', 'sl-meta');
    const announcement = status('sl-status-only');
    const feedback = el('div', `sl-feedback sl-feedback--${variant}`);
    const message = el('span', 'sl-feedback-message', '更改已保存');
    const action = variant === 'snackbar' ? button('撤销', 'sl-button sl-button--quiet') : dismissButton();
    feedback.hidden = true;
    outcome.setAttribute('aria-hidden', 'true');
    base.append(trigger, outcome);
    feedback.append(icon('check'), message, action);
    stage.append(base, feedback, announcement);

    function close(message = '') {
      feedback.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      announcement.textContent = outcome.textContent = message;
      trigger.focus({ preventScroll: true });
    }

    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', feedback.id = `sl-feedback-${++serial}`);
    trigger.addEventListener('click', () => {
      feedback.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      outcome.textContent = '';
      announcement.textContent = message.textContent;
    });
    action.addEventListener('click', () => close(variant === 'snackbar' ? '已撤销更改' : ''));
    stage.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || feedback.hidden) return;
      event.stopPropagation();
      event.preventDefault();
      close();
    });
  }

  function renderFeedbackDialog(stage, variant) {
    const sheet = variant === 'sheet';
    const trigger = button(sheet ? '更多操作' : '移除项目');
    const base = el('div', 'sl-feedback-base');
    const outcome = status('sl-meta');
    const dialog = el('dialog', 'sl-feedback-dialog');
    const backdrop = el('div', 'sl-feedback-shade');
    const feedback = el('div', `sl-feedback sl-feedback--${variant}`);
    const title = el('strong', '', sheet ? '项目操作' : '移除这个项目？');
    const about = el('p', 'sl-meta', sheet ? '为当前项目选择一项操作。' : '项目只会从示例视图中移除。');
    const actions = el('div', 'sl-feedback-actions');
    const cancel = button('取消', 'sl-button sl-button--quiet');
    const confirm = button(sheet ? '标记完成' : '确认移除');
    const scope = `sl-feedback-${++serial}`;

    backdrop.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id = scope);
    dialog.setAttribute('aria-labelledby', title.id = `${scope}-title`);
    dialog.setAttribute('aria-describedby', about.id = `${scope}-description`);
    actions.append(cancel, confirm);
    feedback.append(title, about, actions);
    dialog.append(backdrop, feedback);
    base.append(trigger, outcome);
    stage.append(base, dialog);

    function close(message) {
      dialog.close();
      outcome.textContent = message;
      trigger.focus({ preventScroll: true });
    }

    trigger.addEventListener('click', () => {
      dialog.showModal();
      cancel.focus({ preventScroll: true });
    });
    cancel.addEventListener('click', () => close('已取消'));
    confirm.addEventListener('click', () => close(sheet ? '项目已完成' : '项目已移除'));
    dialog.addEventListener('cancel', event => { event.preventDefault(); close('已取消'); });
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target === backdrop) close('已取消');
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || document.activeElement !== (event.shiftKey ? cancel : confirm)) return;
      event.preventDefault();
      (event.shiftKey ? confirm : cancel).focus();
    });
    return () => { if (dialog.open) dialog.close(); };
  }

  function renderMotion(stage) {
    const track = el('div', 'sl-motion-track');
    const shape = el('span', 'sl-mover');
    shape.append(icon('studio'));
    track.setAttribute('aria-hidden', 'true');
    track.append(shape);
    const control = button('切换状态', 'sl-button sl-button--quiet');
    control.setAttribute('aria-pressed', 'false');
    const row = el('div', 'sl-motion-actions');
    const state = status('sl-meta', '初始状态');
    control.addEventListener('click', () => {
      const active = control.getAttribute('aria-pressed') !== 'true';
      control.setAttribute('aria-pressed', String(active));
      stage.dataset.active = String(active);
      state.textContent = active ? '状态已切换' : '初始状态';
    });
    row.append(control, state);
    stage.append(track, row);
  }

  const tokenKeys = ['canvas', 'surface', 'ink', 'muted', 'accent', 'on-accent', 'tint', 'on-tint', 'line', 'radius', 'control', 'shadow', 'font', 'weight', 'gap', 'duration', 'ease'];
  const tokenReadouts = new WeakMap();

  function exportTokens(stage) {
    const styleId = stage?.dataset.style;
    if (!stage?.isConnected || !stage.classList.contains('style-lab') || !/^[a-z0-9-]+$/.test(styleId ?? '') || !styleById.has(styleId)) return '';
    const css = getComputedStyle(stage);
    const declarations = tokenKeys.map(key => [key, css.getPropertyValue(`--sl-${key}`).trim()]);
    if (declarations.some(([, value]) => !value)) return '';
    return `.style-lab[data-style="${styleId}"] {\n${declarations.map(([key, value]) => `  --sl-${key}: ${value};`).join('\n')}\n}`;
  }

  function refreshTokens(stage) {
    const readouts = tokenReadouts.get(stage);
    if (!readouts || !stage.isConnected) return;
    const css = getComputedStyle(stage);
    readouts.forEach(([key, node]) => { node.textContent = css.getPropertyValue(`--sl-${key}`).trim(); });
  }

  function renderTokens(stage) {
    const swatches = el('div', 'sl-swatches');
    const labels = { canvas: '背景', surface: '表面', accent: '强调', ink: '文字' };
    const values = [];
    Object.entries(labels).forEach(([key, label]) => {
      const item = el('div', 'sl-swatch');
      const sample = el('span', 'sl-swatch-color');
      sample.style.setProperty('--sl-swatch', `var(--sl-${key})`);
      const value = el('code', 'sl-swatch-value', '—');
      values.push([key, value]);
      item.append(sample, el('span', 'sl-swatch-label', label), value);
      swatches.append(item);
    });
    const metrics = el('div', 'sl-token-metrics');
    Object.entries({ radius: '圆角', gap: '间距', duration: '过渡' }).forEach(([key, label]) => {
      const metric = el('code', '', '—');
      values.push([key, metric]);
      const box = el('span', 'sl-token-metric', label);
      box.append(metric);
      metrics.append(box);
    });
    const type = el('span', 'sl-type-sample', 'Aa 09');
    type.setAttribute('aria-hidden', 'true');
    metrics.prepend(type);
    const action = button('复制 CSS', 'sl-button sl-button--quiet');
    const message = status('sl-meta');
    const actions = el('div', 'sl-token-actions');
    actions.append(action, message);
    stage.append(swatches, metrics, actions);

    tokenReadouts.set(stage, values);
    queueMicrotask(() => refreshTokens(stage));

    action.addEventListener('click', async () => {
      const text = exportTokens(stage);
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        message.textContent = '已复制';
      } catch {
        if (!stage.isConnected) return;
        let output = stage.querySelector('textarea');
        if (!output) {
          output = el('textarea', 'sl-token-copy');
          output.setAttribute('aria-label', 'CSS 令牌');
          output.readOnly = true;
          output.rows = 3;
          stage.append(output);
        }
        output.value = text;
        if (document.activeElement === action || document.activeElement === output) {
          output.focus({ preventScroll: true });
          output.select();
          message.textContent = '已选中文字，可手动复制';
        } else message.textContent = '可在下方手动复制';
      }
    });
  }

  const renderers = { navigation: renderNavigation, controls: renderControls, surface: renderSurface, feedback: renderFeedback, motion: renderMotion, tokens: renderTokens };

  function mountEntry(root, entry, context = {}) {
    const style = styleById.get(entry.styleId);
    if (!style) return;
    const reducedMotion = Boolean(context.reducedMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches);
    const stage = createStage(style, 'sample', entry.patternKey, entry.demo.variant, reducedMotion);
    root.replaceChildren(stage);
    const renderer = renderers[entry.patternKey] ?? foundationByKey.get(entry.patternKey)?.mount;
    return renderer?.(stage, style, { ...context, reducedMotion });
  }

  function selectField(label, className) {
    const field = el('label', 'sl-compare-field');
    const select = el('select', className);
    field.append(el('span', '', label), select);
    return [field, select];
  }

  function mountComparison(root, styleId, patternKey) {
    if (!styles.length) return;
    const board = el('div', 'sl-compare');
    const settings = el('div', 'sl-compare-settings');
    const announcement = status('sl-compare-status');
    const [patternField, pattern] = selectField('对照项目', 'sl-compare-pattern');
    Object.entries(families).filter(([id]) => id !== 'tokens').forEach(([id, [, label]]) => pattern.add(new Option(label, id)));
    const foundations = el('optgroup');
    foundations.label = '底层细节';
    foundations.append(new Option('设计令牌', 'tokens'));
    foundationSamples.forEach(sample => foundations.append(new Option(sample.nameZh, sample.key)));
    pattern.add(foundations);
    if ([...pattern.options].some(option => option.value === patternKey)) pattern.value = patternKey;
    settings.append(patternField, announcement);
    const lanes = el('div', 'sl-compare-lanes');
    const left = styleById.get(styleId) ?? styles[0];
    const right = styles.find(style => style.id === 'material-3' && style.id !== left.id) ?? styles.find(style => style.id !== left.id) ?? left;
    const defaults = [left, right];
    const columns = defaults.map((style, index) => {
      const [field, select] = selectField(index === 0 ? '左侧风格' : '右侧风格', 'sl-compare-style');
      groups.forEach(group => {
        const list = el('optgroup');
        list.label = group.nameZh;
        styles.filter(item => item.group === group.id).forEach(item => list.append(new Option(item.nameZh, item.id)));
        if (list.childElementCount) select.add(list);
      });
      select.value = style.id;
      const panel = el('section', 'sl-compare-lane');
      const info = el('div', 'sl-compare-info');
      const title = el('h2', 'sl-compare-title');
      const english = el('span', 'sl-compare-english');
      const note = el('p', 'sl-compare-note');
      const demo = el('div', 'sl-compare-demo');
      title.id = `sl-compare-${++serial}`;
      panel.setAttribute('aria-labelledby', title.id);
      info.append(title, english);
      panel.append(field, info, demo, note);
      lanes.append(panel);
      let cleanup;

      const render = () => {
        const entry = entryById.get(`${select.value}-${pattern.value}`);
        if (!entry) return;
        if (typeof cleanup === 'function') cleanup();
        title.textContent = entry.nameZh;
        english.textContent = entry.name;
        note.textContent = entry.techniqueZh;
        cleanup = entry.mount(demo, entry);
      };
      select.addEventListener('change', () => {
        render();
        announcement.textContent = `${index === 0 ? '左侧' : '右侧'}风格已切换：${select.selectedOptions[0].label}`;
      });
      return { render, dispose: () => { if (typeof cleanup === 'function') cleanup(); } };
    });
    pattern.addEventListener('change', () => {
      columns.forEach(column => column.render());
      announcement.textContent = `对照项目已切换：${pattern.selectedOptions[0].label}`;
    });
    board.append(settings, lanes);
    root.replaceChildren(board);
    columns.forEach(column => column.render());
    return () => columns.forEach(column => column.dispose());
  }

  window.SIMPUI_STYLE_LAB = { styles, groups, entries, mountPreview, mountComparison, exportTokens, refreshTokens };
})();
