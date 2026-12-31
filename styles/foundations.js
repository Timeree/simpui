(() => {
  'use strict';

  let serial = 0;

  function el(tag, className = '', text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function probe(stage, kind, reducedMotion) {
    const root = el('div', `slf slf-${kind}`);
    if (reducedMotion) root.dataset.reduced = 'true';
    stage.append(root);
    return root;
  }

  function toggle(label, enabled, change) {
    const button = el('button', 'slf-tool', label);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(enabled));
    button.addEventListener('click', () => {
      enabled = !enabled;
      button.setAttribute('aria-pressed', String(enabled));
      change(enabled);
    });
    return button;
  }

  function choices(label, options, current, change) {
    const group = el('div', 'slf-choices');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const name = `slf-choice-${++serial}`;
    options.forEach(([value, text]) => {
      const radioLabel = el('label', 'slf-choice');
      const input = el('input', 'slf-choice-input');
      Object.assign(input, { type: 'radio', name, value, checked: value === current });
      input.addEventListener('change', () => { if (input.checked) change(value); });
      radioLabel.append(input, el('span', 'slf-choice-label', text));
      group.append(radioLabel);
    });
    return group;
  }

  function onConnected(root, measure) {
    let active = true;
    let frame;
    queueMicrotask(() => {
      if (!active) return;
      if (root.isConnected) measure();
      else frame = requestAnimationFrame(() => { if (root.isConnected) measure(); });
    });
    return () => {
      active = false;
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }

  function measurement(label) {
    const value = el('code', 'slf-value', '—');
    const item = el('span', 'slf-measure', label);
    item.append(' ', value);
    return [item, value];
  }

  function status(text = '') {
    const message = el('p', 'slf-note', text);
    message.setAttribute('role', 'status');
    return message;
  }

  function mountType(stage, _style, { reducedMotion } = {}) {
    const root = probe(stage, 'type', reducedMotion);
    const tools = el('div', 'slf-tools');
    const [family, familyValue] = measurement('标题字族首项');
    const sheet = el('div', 'slf-panel slf-type-sheet');
    const roles = [
      ['title', '标题', '北岸 Cove'],
      ['body', '正文', '沿着步道向北走，直到看见海面上的第一束光。'],
      ['note', '注记', '第 07 辑 · 06:20']
    ].map(([kind, label, content]) => {
      const section = el('div', 'slf-type-role');
      const copy = el('p', `slf-type-text slf-type-text--${kind}`, content);
      const legend = el('div', 'slf-type-legend');
      const value = el('code', 'slf-value', '—');
      legend.append(el('span', '', label), value);
      section.append(legend, copy);
      sheet.append(section);
      return { legend, copy, value };
    });
    const note = el('p', 'slf-note', '字号 / 行高（px） · 字重');

    function measure() {
      const stack = getComputedStyle(roles[0].copy).fontFamily;
      if (!stack) return;
      familyValue.textContent = stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
      familyValue.title = stack;
      roles.forEach(({ copy, value }) => {
        const { fontSize, lineHeight, fontWeight } = getComputedStyle(copy);
        value.textContent = `${parseFloat(fontSize)} / ${parseFloat(lineHeight)} · ${fontWeight}`;
      });
    }

    const guides = toggle('字阶标尺', true, enabled => {
      root.classList.toggle('slf-guides', enabled);
      note.hidden = family.hidden = !enabled;
      roles.forEach(({ legend }) => { legend.hidden = !enabled; });
    });
    root.classList.add('slf-guides');
    tools.append(guides, family);
    root.append(tools, sheet, note);
    return onConnected(root, measure);
  }

  function mountDensity(stage, _style, { reducedMotion } = {}) {
    const root = probe(stage, 'density', reducedMotion);
    root.dataset.density = 'base';
    const tools = el('div', 'slf-tools');
    const rows = el('ul', 'slf-panel slf-density-list');
    [['北岸步道', '06:20'], ['海边长廊', '07:45'], ['山谷入口', '09:10']].forEach(([name, time], index) => {
      const row = el('li', 'slf-density-row');
      const order = el('span', 'slf-density-order', `0${index + 1}`);
      order.setAttribute('aria-hidden', 'true');
      row.append(order, el('strong', '', name), el('time', 'slf-density-time', time));
      rows.append(row);
    });
    const metrics = el('div', 'slf-metrics');
    const [gap, gapValue] = measurement('行间距');
    const [padding, paddingValue] = measurement('行内边距（上下）');
    const [radius, radiusValue] = measurement('圆角（外 / 内）');
    metrics.append(gap, padding, radius);

    function measure() {
      const list = getComputedStyle(rows);
      const row = getComputedStyle(rows.firstElementChild);
      if (!list.rowGap) return;
      gapValue.textContent = list.rowGap;
      paddingValue.textContent = row.paddingBlockStart;
      radiusValue.textContent = `${list.borderStartStartRadius} / ${row.borderStartStartRadius}`;
    }

    const modes = [['compact', '紧凑'], ['base', '基准'], ['relaxed', '宽松']];
    tools.append(choices('列表密度', modes, 'base', value => {
      root.dataset.density = value;
      measure();
    }), toggle('测量线', false, enabled => root.classList.toggle('slf-guides', enabled)));
    root.append(tools, rows, metrics);
    return onConnected(root, measure);
  }

  function mountElevation(stage, _style, { reducedMotion } = {}) {
    const root = probe(stage, 'elevation', reducedMotion);
    root.classList.add('slf-front', 'slf-shadows');
    const tools = el('div', 'slf-tools');
    const scene = el('div', 'slf-scene');
    const content = el('div', 'slf-plane slf-plane--content');
    const actions = el('div', 'slf-plane slf-plane--actions');
    const lines = el('div', 'slf-plane-lines');
    const handle = el('span', 'slf-plane-handle');
    lines.setAttribute('aria-hidden', 'true');
    handle.setAttribute('aria-hidden', 'true');
    lines.append(el('i'), el('i'), el('i'));
    content.append(el('strong', '', '内容面'), lines);
    actions.append(handle, el('strong', '', '工具面'));
    scene.append(content, actions);

    const order = status('由后到前：画布 → 内容面 → 工具面');
    const shadow = toggle('显示投影', true, enabled => root.classList.toggle('slf-shadows', enabled));
    tools.append(toggle('工具面置前', true, enabled => {
      root.classList.toggle('slf-front', enabled);
      order.textContent = enabled ? '由后到前：画布 → 内容面 → 工具面' : '由后到前：画布 → 工具面 → 内容面';
    }), shadow, el('span', 'slf-note slf-no-shadow', '此风格未设投影'));
    root.append(tools, scene, order);

    return onConnected(root, () => {
      if (getComputedStyle(actions).boxShadow !== 'none') return;
      root.classList.add('slf-flat');
      shadow.hidden = true;
    });
  }

  function mountStates(stage, _style, { reducedMotion } = {}) {
    const root = probe(stage, 'states', reducedMotion);
    const live = el('div', 'slf-panel slf-state-live');
    const tools = el('div', 'slf-tools');
    const target = el('button', 'slf-key', '收藏');
    target.type = 'button';
    target.setAttribute('aria-pressed', 'false');
    const check = el('span', 'slf-key-check', '✓');
    check.setAttribute('aria-hidden', 'true');
    target.prepend(check);
    target.addEventListener('click', () => {
      target.setAttribute('aria-pressed', String(target.getAttribute('aria-pressed') !== 'true'));
    });
    const guide = '用 Tab 聚焦，按住空格观察按压，松开切换收藏。';
    const note = status(guide);
    const disable = toggle('禁用按钮', false, enabled => {
      target.disabled = enabled;
      note.textContent = enabled ? '收藏暂不可用；按 Tab 会跳过此按钮。' : guide;
    });
    tools.append(target, disable);
    live.append(tools, note);

    const samples = el('ul', 'slf-state-samples');
    samples.setAttribute('aria-label', '短暂状态对照（静态）');
    [['hover', '悬停'], ['focus', '聚焦'], ['press', '按下']].forEach(([kind, label]) => {
      const item = el('li', 'slf-state-sample');
      const chip = el('span', 'slf-key', '收藏');
      chip.dataset.preview = kind;
      chip.setAttribute('aria-hidden', 'true');
      item.append(chip, el('span', 'slf-note', label));
      samples.append(item);
    });
    root.append(live, samples);
  }

  window.SIMPUI_FOUNDATION_SAMPLES = [
    {
      key: 'type-scale', name: 'Typography Scale', nameZh: '字阶与行框',
      descriptionZh: '切换字阶标尺，对照标题、正文和注记的行框。',
      techniqueZh: '复用风格的字族栈和标题字重，用字号和行高建立阅读顺序。标尺读取当前 CSS 计算值；行框不同于字形边界，实际字形也可能来自回退字族。',
      tags: ['Typography', 'Type Scale', 'Line Height', '排版', '字号', '字重', '行高', '字体栈'],
      mount: mountType
    },
    {
      key: 'density', name: 'Spacing, Density & Corners', nameZh: '间距密度与圆角',
      descriptionZh: '切换三档密度，打开测量线观察列表的留白与两重边角。',
      techniqueZh: '从同一个间距令牌派生行间距和内边距，让字阶与圆角保持不变。外框和行分别用表面与控件的圆角，读数是本例 CSS 计算值。',
      tags: ['Spacing', 'Density', 'Geometry', 'Corner Radius', '密度', '留白', '内边距', '圆角', '几何'],
      mount: mountDensity
    },
    {
      key: 'elevation', name: 'Elevation & Layering', nameZh: '表面与层叠',
      descriptionZh: '交换两个表面的前后位置，再对照投影开启和关闭。',
      techniqueZh: '在独立堆叠上下文里用 z-index 决定谁遮挡谁。阴影只画在前层，可独立关闭；没有阴影时，用边缘、色调和遮挡传达层次。',
      tags: ['Elevation', 'Stacking Context', 'Box Shadow', 'z-index', '投影', '表面', '遮挡', '层叠'],
      mount: mountElevation
    },
    {
      key: 'interaction-states', name: 'Interaction States', nameZh: '控件交互状态',
      descriptionZh: '悬停、聚焦或按住收藏按钮；再切换选中与禁用，区分短暂和持久反馈。',
      techniqueZh: '悬停用下划线、聚焦用外轮廓、按下用内缘或内影，避免都靠换色。`:active` 只在按压时生效；原生按钮用 `aria-pressed` 表达收藏，禁用后退出 Tab 顺序。',
      tags: ['Hover', 'Focus Visible', 'Active', 'Pressed', 'Disabled', '悬停', '键盘焦点', '按压', '禁用'],
      mount: mountStates
    }
  ];
})();
