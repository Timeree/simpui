(() => {
  'use strict';

  const icons = {
    file: '<path d="M6 3.5h8l4 4v13H6zM14 3.5V8h4M9 12h6m-6 4h6"/>',
    panel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M13 5v14"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
    up: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
    down: '<path d="M12 5v14m-5-5 5 5 5-5"/>',
  };
  const icon = (name) => `<svg class="sc-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;

  function bind(stage, setup) {
    const listeners = new AbortController();
    const $ = (selector) => stage.querySelector(selector);
    const on = (target, type, listener) => target.addEventListener(type, listener, { signal: listeners.signal });
    const dispose = setup({ stage, $, on });
    return () => { listeners.abort(); dispose?.(); };
  }

  const confirmationMarkup = (id) => `
      <div class="sc-unit sc-stack">
        <div class="sc-summary">
          <span class="sc-symbol">${icon('file')}</span>
          <div><strong data-sc-draft>展签初稿</strong><small data-sc-detail>待校对</small></div>
        </div>
        <div class="sc-row">
          <button class="sc-button" type="button" data-sc-open aria-haspopup="dialog" aria-controls="${id}-dialog">移除草稿</button>
          <p class="sc-status" role="status" data-sc-status></p>
        </div>
      </div>
      <dialog class="sc-dialog sc-confirm" id="${id}-dialog" aria-labelledby="${id}-title" aria-describedby="${id}-description">
        <h2 class="sc-title" id="${id}-title">移除这份草稿？</h2>
        <p class="sc-description" id="${id}-description">“展签初稿”将从清单中移除。</p>
        <form class="sc-row sc-confirm-actions" method="dialog">
          <button class="sc-button" type="submit" value="cancel" autofocus>取消</button>
          <button class="sc-button sc-danger" type="submit" value="confirm">确认移除</button>
        </form>
      </dialog>`;

  function setupConfirmation({ $, on }) {
    const dialog = $('dialog');
    const trigger = $('[data-sc-open]');
    const status = $('[data-sc-status]');
    let removed = false;

    function update(next) {
      removed = next;
      $('[data-sc-draft]').textContent = removed ? '暂无草稿' : '展签初稿';
      $('[data-sc-detail]').textContent = removed ? '清单为空' : '待校对';
      trigger.textContent = removed ? '恢复草稿' : '移除草稿';
      if (removed) {
        trigger.removeAttribute('aria-haspopup');
        trigger.removeAttribute('aria-controls');
      } else {
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', dialog.id);
      }
      status.textContent = removed ? '已移除' : '已恢复';
    }

    on(trigger, 'click', () => {
      if (removed) { update(false); return; }
      if (dialog.open) return;
      dialog.returnValue = 'cancel';
      trigger.focus({ preventScroll: true });
      dialog.showModal();
    });
    on(dialog, 'cancel', (event) => event.stopPropagation());
    on(dialog, 'close', () => {
      if (dialog.open) return;
      if (dialog.returnValue === 'confirm') update(true);
      else status.textContent = '已取消';
      trigger.focus({ preventScroll: true });
    });

    return () => { if (dialog.open) dialog.close(); };
  }

  const drawerMarkup = (id) => `
      <div class="sc-unit sc-drawer-frame">
        <div class="sc-stack" data-sc-underlay>
          <ul class="sc-density-list" role="list" aria-label="排布示例">
            <li>展签</li><li>海报</li><li>邀请函</li>
          </ul>
          <div class="sc-row">
            <button type="button" class="sc-button" data-sc-open aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}-drawer">${icon('panel')}排布选项</button>
            <p class="sc-status" role="status" data-sc-status>常规间距</p>
          </div>
        </div>
        <dialog class="sc-dialog sc-drawer" id="${id}-drawer" aria-labelledby="${id}-title">
          <form method="dialog" class="sc-stack">
            <div class="sc-drawer-head">
              <h2 class="sc-title" id="${id}-title">排布选项</h2>
              <button type="submit" class="sc-button sc-icon-button" value="cancel" aria-label="关闭选项" autofocus>${icon('close')}</button>
            </div>
            <label class="sc-option"><input type="checkbox">紧凑间距</label>
            <button type="submit" class="sc-button sc-primary sc-start" value="apply">应用</button>
          </form>
        </dialog>
      </div>`;

  function setupDrawer({ $, on }) {
    const dialog = $('dialog');
    const trigger = $('[data-sc-open]');
    const underlay = $('[data-sc-underlay]');
    const checkbox = $('input');
    const close = $('button[type="submit"]');
    let compact = checkbox.checked;

    on(trigger, 'click', () => {
      if (dialog.open) return;
      checkbox.checked = compact;
      dialog.returnValue = 'cancel';
      trigger.focus({ preventScroll: true });
      dialog.show();
      underlay.inert = true;
      trigger.setAttribute('aria-expanded', 'true');
      close.focus({ preventScroll: true });
    });
    on(dialog, 'keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    });
    on(dialog, 'close', () => {
      if (dialog.open) return;
      underlay.inert = false;
      trigger.setAttribute('aria-expanded', 'false');
      if (dialog.returnValue === 'apply') {
        compact = checkbox.checked;
        $('.sc-density-list').toggleAttribute('data-sc-compact', compact);
        $('[data-sc-status]').textContent = compact ? '紧凑间距' : '常规间距';
      }
      trigger.focus({ preventScroll: true });
    });

    return () => { if (dialog.open) dialog.close(); };
  }

  const comboboxMarkup = (id) => `
      <div class="sc-unit sc-combobox">
        <label class="sc-label" for="${id}-city">目的地</label>
        <div class="sc-combobox-anchor">
          <div class="sc-entry sc-entry-with-icon">
            ${icon('search')}
            <input id="${id}-city" type="text" role="combobox" autocomplete="off" spellcheck="false" placeholder="输入城市或拼音" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-options">
          </div>
          <ul class="sc-listbox" id="${id}-options" role="listbox" aria-label="城市建议" hidden></ul>
        </div>
        <p class="sc-status" role="status" data-sc-status>未选择城市</p>
      </div>`;

  function setupCombobox({ stage, $, on }) {
    const cities = [
      ['杭州', 'Hangzhou'], ['上海', 'Shanghai'], ['苏州', 'Suzhou'],
      ['南京', 'Nanjing'], ['宁波', 'Ningbo'], ['成都', 'Chengdu'],
    ];
    const input = $('input');
    const list = $('[role="listbox"]');
    const status = $('[data-sc-status]');
    let matches = [];
    let selected = '';
    let active = -1;
    let composing = false;

    function activate(index) {
      active = index;
      Array.from(list.children).forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
      const option = list.children[index];
      if (!option) { input.removeAttribute('aria-activedescendant'); return; }
      input.setAttribute('aria-activedescendant', option.id);
      const bounds = list.getBoundingClientRect();
      const row = option.getBoundingClientRect();
      if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
      if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
    }

    function setOpen(open) {
      input.setAttribute('aria-expanded', String(open));
      list.hidden = !open;
      activate(-1);
    }

    function suggest() {
      const query = input.value.trim().normalize('NFKC').toLowerCase();
      matches = cities.filter(([name, pinyin]) => name.includes(query) || pinyin.toLowerCase().includes(query));
      list.replaceChildren(...matches.map(([name, pinyin], index) => {
        const option = stage.ownerDocument.createElement('li');
        option.id = `${list.id}-${index}`;
        option.setAttribute('role', 'option');
        option.dataset.scOption = index;
        const transliteration = stage.ownerDocument.createElement('small');
        transliteration.lang = 'zh-Latn';
        transliteration.setAttribute('aria-hidden', 'true');
        transliteration.textContent = pinyin;
        option.append(name, transliteration);
        return option;
      }));
      list.scrollTop = 0;
      setOpen(matches.length > 0);
      status.textContent = matches.length ? `有 ${matches.length} 个城市建议` : '没有匹配的城市';
    }

    function dismiss() {
      if (list.hidden) return;
      setOpen(false);
      status.textContent = selected ? `已选：${selected}` : '未选择城市';
    }

    function choose(index) {
      if (!matches[index]) return;
      selected = input.value = matches[index][0];
      dismiss();
      input.focus({ preventScroll: true });
    }

    on(input, 'input', (event) => {
      if (composing || event.isComposing) return;
      selected = '';
      suggest();
    });
    on(input, 'compositionstart', () => { composing = true; dismiss(); });
    on(input, 'compositionend', () => { composing = false; selected = ''; suggest(); });
    on(input, 'click', () => { if (list.hidden && !composing) suggest(); });
    on(input, 'blur', dismiss);
    on(list, 'mousedown', (event) => {
      if (event.target.closest('[data-sc-option]')) event.preventDefault();
    });
    on(list, 'click', (event) => {
      const option = event.target.closest('[data-sc-option]');
      if (option) choose(Number(option.dataset.scOption));
    });
    on(input, 'keydown', (event) => {
      if (composing || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const key = event.key;
      if (key === 'Escape' && !list.hidden) {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      } else if (key === 'Enter' && !list.hidden && active >= 0) {
        event.preventDefault();
        choose(active);
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (list.hidden) suggest();
        if (list.hidden) return;
        event.preventDefault();
        activate(key === 'ArrowDown' ? Math.min(active + 1, matches.length - 1) : active < 0 ? matches.length - 1 : Math.max(active - 1, 0));
      }
    });
  }

  const radioMarkup = (id) => `
      <div class="sc-unit sc-stack">
        <fieldset class="sc-group">
          <legend class="sc-label">导出格式</legend>
          <div class="sc-options">
            <label class="sc-option"><input type="radio" name="${id}-format" value="pdf" checked><span lang="en">PDF</span><small>用于打印</small></label>
            <label class="sc-option"><input type="radio" name="${id}-format" value="svg"><span lang="en">SVG</span><small>矢量图形</small></label>
            <label class="sc-option"><input type="radio" name="${id}-format" value="png"><span lang="en">PNG</span><small>透明背景</small></label>
          </div>
        </fieldset>
        <p class="sc-status" role="status" data-sc-status>导出为 .pdf</p>
      </div>`;

  function setupRadio({ $, on }) {
    on($('fieldset'), 'change', (event) => {
      $('[data-sc-status]').textContent = `导出为 .${event.target.value}`;
    });
  }

  const selectAllMarkup = () => `
      <fieldset class="sc-unit sc-group sc-checklist">
        <legend class="sc-label">包含内容</legend>
        <div class="sc-options">
          <div class="sc-select-all">
            <label class="sc-option"><input type="checkbox" data-sc-all>全选</label>
            <p class="sc-status" role="status" data-sc-status>已选 1 / 3</p>
          </div>
          <label class="sc-option"><input type="checkbox" data-sc-item checked>正文</label>
          <label class="sc-option"><input type="checkbox" data-sc-item>注释</label>
          <label class="sc-option"><input type="checkbox" data-sc-item>附件</label>
        </div>
      </fieldset>`;

  function setupSelectAll({ stage, $, on }) {
    const all = $('[data-sc-all]');
    const items = Array.from(stage.querySelectorAll('[data-sc-item]'));
    const status = $('[data-sc-status]');

    function update() {
      const count = items.filter((item) => item.checked).length;
      all.checked = count === items.length;
      all.indeterminate = count > 0 && count < items.length;
      status.textContent = `已选 ${count} / ${items.length}`;
    }

    on($('fieldset'), 'change', (event) => {
      if (event.target === all) items.forEach((item) => { item.checked = all.checked; });
      update();
    });
    update();
  }

  const fileMarkup = (id) => `
      <div class="sc-unit sc-stack">
        <label class="sc-dropzone" data-sc-drop>
          <input class="sc-file-input" type="file" multiple aria-labelledby="${id}-label" aria-describedby="${id}-hint">
          <span class="sc-drop-label" id="${id}-label">${icon('upload')}选择文件</span>
          <small id="${id}-hint">也可拖到这里，只显示文件名。</small>
        </label>
        <div class="sc-stack sc-file-results">
          <div class="sc-row">
            <p class="sc-status" role="status" data-sc-status>未选择文件</p>
            <button class="sc-button" type="button" data-sc-clear hidden>清空</button>
          </div>
          <ul class="sc-file-list" role="list" aria-label="所选文件名" tabindex="0" hidden></ul>
        </div>
      </div>`;

  function setupFile({ stage, $, on }) {
    const input = $('input');
    const zone = $('[data-sc-drop]');
    const clear = $('[data-sc-clear]');
    const list = $('ul');
    const status = $('[data-sc-status]');
    let dragDepth = 0;

    function showFiles(files) {
      const names = Array.from(files, (file) => file.name);
      input.value = '';
      list.replaceChildren(...names.map((name) => {
        const li = stage.ownerDocument.createElement('li');
        li.dir = 'auto';
        li.textContent = name;
        return li;
      }));
      list.scrollTop = 0;
      list.hidden = clear.hidden = names.length === 0;
      status.textContent = names.length ? `已选 ${names.length} 个文件` : '未选择文件';
    }

    const hasFiles = (event) => Array.from(event.dataTransfer?.types ?? []).includes('Files');
    on(input, 'change', () => { if (input.files.length) showFiles(input.files); });
    on(clear, 'click', () => { input.focus({ preventScroll: true }); showFiles([]); });
    on(zone, 'dragenter', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth += 1;
      zone.setAttribute('data-sc-drop-active', '');
    });
    on(zone, 'dragover', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    on(zone, 'dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) zone.removeAttribute('data-sc-drop-active');
    });
    on(zone, 'drop', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth = 0;
      zone.removeAttribute('data-sc-drop-active');
      if (event.dataTransfer.files.length) showFiles(event.dataTransfer.files);
    });
  }

  const reorderMarkup = (id) => `
      <div class="sc-unit sc-stack">
        <p class="sc-label" id="${id}-label">处理顺序</p>
        <ol class="sc-order-list" role="list" aria-labelledby="${id}-label">
          ${['校对展签', '确认场地', '印邀请函'].map((name, index) => `<li>
            <span class="sc-position" aria-hidden="true">${index + 1}</span><span class="sc-order-name">${name}</span>
            <button class="sc-button sc-icon-button" type="button" data-sc-step="-1" aria-label="上移${name}" aria-disabled="${index === 0}">${icon('up')}</button>
            <button class="sc-button sc-icon-button" type="button" data-sc-step="1" aria-label="下移${name}" aria-disabled="${index === 2}">${icon('down')}</button>
          </li>`).join('\n          ')}
        </ol>
        <p class="sc-status" role="status" data-sc-status></p>
      </div>`;

  function setupReorder({ $, on }) {
    const list = $('ol');
    const status = $('[data-sc-status]');

    on(list, 'click', (event) => {
      const button = event.target.closest('[data-sc-step]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const row = button.closest('li');
      const up = Number(button.dataset.scStep) < 0;
      const position = Array.from(list.children).indexOf(row) + (up ? 0 : 2);
      list.insertBefore(row, up ? row.previousElementSibling : row.nextElementSibling.nextElementSibling);
      Array.from(list.children).forEach((item, index) => {
        item.querySelector('.sc-position').textContent = index + 1;
        item.querySelector('[data-sc-step="-1"]').setAttribute('aria-disabled', String(index === 0));
        item.querySelector('[data-sc-step="1"]').setAttribute('aria-disabled', String(index === list.children.length - 1));
      });
      button.focus({ preventScroll: true });
      status.textContent = `${row.querySelector('.sc-order-name').textContent}移至第 ${position} 位`;
    });
  }

  const submitMarkup = (id) => `
      <div class="sc-unit sc-stack">
        <form class="sc-stack" aria-describedby="${id}-status">
          <label class="sc-label" for="${id}-name">草稿名称</label>
          <input class="sc-entry sc-field" id="${id}-name" type="text" value="界面速记" maxlength="28" required>
          <button class="sc-button sc-primary sc-start" type="submit">提交</button>
        </form>
        <p class="sc-status" id="${id}-status" role="status" data-sc-status>就绪 · 本地模拟</p>
      </div>`;

  function setupSubmit({ $, on }) {
    const form = $('form');
    const field = $('input');
    const button = $('button');
    const status = $('[data-sc-status]');
    let state = 'idle';
    let timer;

    function render(next, message) {
      state = next;
      const pending = state === 'pending';
      form.setAttribute('aria-busy', String(pending));
      field.readOnly = pending;
      button.disabled = pending;
      button.setAttribute('aria-disabled', String(pending));
      button.textContent = { idle: '提交', pending: '提交中…', error: '重试', success: '再次提交' }[state];
      status.dataset.scState = state;
      status.textContent = message;
    }

    on(form, 'submit', (event) => {
      event.preventDefault();
      if (state === 'pending') return;
      const retrying = state === 'error';
      const title = field.value;
      render('pending', '正在提交…');
      timer = setTimeout(() => {
        render(retrying ? 'success' : 'error', retrying ? `模拟成功：${title}` : '模拟超时，可以重试。');
      }, 700);
    });
    on(field, 'input', () => { if (state !== 'pending') render('idle', '就绪 · 本地模拟'); });

    return () => clearTimeout(timer);
  }

  const stylesheet = typeof document !== 'undefined' && document.currentScript?.src
    ? new URL('./components.css', document.currentScript.src).href : '';

  function galleryStyles() {
    if (!stylesheet) return '';
    // Reuse the loaded sheet without a request; file: documents may deny CSSOM access.
    try {
      const sheet = Array.from(document.styleSheets).find((candidate) => candidate.href === stylesheet);
      return Array.from(sheet?.cssRules ?? [], (rule) => rule.cssText).join('\n');
    } catch { return ''; }
  }

  const pageStyles = `:root { color-scheme: light dark; }
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; padding: 20px; background: light-dark(#f6f7fa, #161820); color: CanvasText; font: 15px/1.5 system-ui, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif; }
main { inline-size: min(100%, 440px); margin-inline: auto; }
h1 { margin: 0 0 12px; font-size: 22px; }
`;
  const fallbackStyles = `.sc-stage { padding: 12px; border-radius: 12px; background: Canvas; }
.sc-stage button, .sc-stage input { font: inherit; }
.sc-stage button { min-block-size: 36px; }
.sc-stage :focus-visible { outline: 2px solid Highlight; outline-offset: 3px; }
.sc-option { display: flex; align-items: center; gap: 8px; padding: 4px; }
.sc-options { display: grid; }
.sc-drawer-frame { position: relative; }
.sc-drawer { inset: 0 0 auto auto; margin: 0; max-inline-size: 100%; }
.sc-file-list { max-block-size: 90px; overflow: auto; overflow-wrap: anywhere; }
.sc-listbox [role='option'] { padding: 4px; cursor: pointer; }
.sc-listbox [role='option'][aria-selected='true'] { background: Highlight; color: HighlightText; }
.sc-stage [aria-disabled='true'] { opacity: .6; }
`;

  function standalone(entry, kind, markup, setup) {
    return `<!doctype html>
<html lang="zh-Hans">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${entry.nameZh}</title>
  <style>
${pageStyles}${galleryStyles() || fallbackStyles}
  </style>
</head>
<body>
  <main>
    <h1>${entry.nameZh}</h1>
    <div class="sc-stage" data-sc-kind="${kind}" id="example">${markup('sc-example')}
    </div>
    <noscript><p>请启用 JavaScript 以使用完整交互。</p></noscript>
  </main>
  <script>
${bind.toString()}

${setup.toString()}

    bind(document.getElementById('example'), ${setup.name});
  </script>
</body>
</html>`;
  }

  function component(meta, markup, setup) {
    const kind = meta.id.slice('component-'.length);
    return {
      ...meta,
      mount(root, _entry, { reducedMotion } = {}) {
        const stage = root.ownerDocument.createElement('div');
        const instance = `sc-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
        stage.className = 'sc-stage';
        stage.dataset.scKind = kind;
        stage.toggleAttribute('data-sc-reduced', Boolean(reducedMotion));
        stage.innerHTML = markup(instance);
        root.replaceChildren(stage);
        const cleanup = bind(stage, setup);
        return () => { cleanup(); stage.remove(); };
      },
      source() { return standalone(meta, kind, markup, setup); },
    };
  }

  window.SIMPUI_COMPONENT_CATALOG = [
    component({
      id: 'component-confirm-dialog', name: 'Confirmation Dialog', nameZh: '确认对话框', category: 'surfaces',
      description: 'Ask for confirmation before removing a draft.',
      descriptionZh: '移除草稿前，先让用户确认或取消。',
      technique: 'Native modal dialog with a method="dialog" form and automatic focus return',
      techniqueZh: '用 showModal() 打开原生对话框；由 method="dialog" 表单返回结果，关闭时焦点回到触发按钮。',
      tags: ['dialog', 'modal', 'confirm', 'focus'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Open the dialog and confirm or cancel.' },
      interactionZh: '点“移除草稿”，试试确认、取消或 Esc。',
    }, confirmationMarkup, setupConfirmation),
    component({
      id: 'component-side-drawer', name: 'Side Drawer', nameZh: '侧边抽屉', category: 'surfaces',
      description: 'Change layout options from an inset drawer without blocking the page.',
      descriptionZh: '在侧边调整排布，无需遮挡整个页面。',
      technique: 'Nonmodal dialog with an end-anchored panel and local focus handling',
      techniqueZh: '用 show() 打开非模态对话框，抽屉定位在示例内，只停用被覆盖的区域。',
      tags: ['drawer', 'panel', 'nonmodal', 'focus'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Open the drawer and apply compact spacing.' },
      interactionZh: '打开排布选项，切换间距后应用。',
    }, drawerMarkup, setupDrawer),
    component({
      id: 'component-combobox', name: 'Autocomplete Combobox', nameZh: '自动补全组合框', category: 'controls',
      description: 'Find a city by Chinese name or pinyin and choose a suggestion without leaving the field.',
      descriptionZh: '输入中文或拼音，直接从建议中选择城市。',
      technique: 'Editable combobox, filtered listbox, and aria-activedescendant keyboard navigation',
      techniqueZh: '输入框保留焦点，建议列表随输入过滤，通过 aria-activedescendant 标记当前键盘选项。',
      tags: ['autocomplete', 'combobox', 'listbox', 'pinyin'], difficulty: 'advanced',
      demo: { type: 'custom', hint: 'Type a city or pinyin, then use an arrow key and Enter.' },
      interactionZh: '试输「shang」，按方向键与 Enter 选取建议。',
    }, comboboxMarkup, setupCombobox),
    component({
      id: 'component-radio-group', name: 'Radio Group', nameZh: '单选按钮组', category: 'controls',
      description: 'Choose one export format from a labeled set of alternatives.',
      descriptionZh: '从一组明确列出的选项中，选一种导出格式。',
      technique: 'Native same-name radios grouped with fieldset and legend',
      techniqueZh: '用 fieldset 与 legend 命名整组，同名原生单选按钮提供互斥选择和方向键操作。',
      tags: ['radio', 'fieldset', 'forms', 'keyboard'], difficulty: 'beginner',
      demo: { type: 'custom', hint: 'Choose a format or use the arrow keys in the group.' },
      interactionZh: '单击选项，或聚焦后用方向键切换格式。',
    }, radioMarkup, setupRadio),
    component({
      id: 'component-select-all', name: 'Tri-state Select All', nameZh: '三态全选', category: 'controls',
      description: 'A parent checkbox reflects whether none, some, or all items are selected.',
      descriptionZh: '全选框反映未选、部分选中和全部选中。',
      technique: 'Derived checked and indeterminate properties on a native parent checkbox',
      techniqueZh: '按子项数量派生全选框的 checked 与 indeterminate 属性，再用全选框批量更新子项。',
      tags: ['checkbox', 'select all', 'indeterminate', 'mixed'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Toggle a child or the parent checkbox.' },
      interactionZh: '勾选个别子项或全选，观察全选框的变化。',
    }, selectAllMarkup, setupSelectAll),
    component({
      id: 'component-file-picker', name: 'File Picker & Drop Zone', nameZh: '文件选择与拖放', category: 'controls',
      description: 'Pick or drop local files to list their names, without reading or uploading them.',
      descriptionZh: '选择或拖入本地文件；只显示名称，不读取内容，也不上传。',
      technique: 'Native file input and drag events that display only local file names',
      techniqueZh: '用原生文件输入保留触屏和键盘入口，拖放与选择共用文件名列表。',
      tags: ['file', 'file picker', 'dropzone', 'drag and drop'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Pick local files or drop them into the outlined area.' },
      interactionZh: '点“选择文件”或拖入文件，查看本地文件名。',
    }, fileMarkup, setupFile),
    component({
      id: 'component-reorder-list', name: 'Reorderable List', nameZh: '可重排列表', category: 'data',
      description: 'Change the order of items using buttons that work with touch and keyboard.',
      descriptionZh: '用上移、下移调整顺序，不依赖拖拽。',
      technique: 'DOM reordering with labeled move buttons, retained focus, and status announcements',
      techniqueZh: '移动真实列表节点，保留操作按钮的焦点，并用状态区播报新位置。',
      tags: ['list', 'reorder', 'keyboard', '排序'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Use the up and down buttons with a pointer or keyboard.' },
      interactionZh: '点上下箭头，或用 Tab 聚焦按钮后按 Enter。',
    }, reorderMarkup, setupReorder),
    component({
      id: 'component-async-submit', name: 'Async Submit', nameZh: '异步提交', category: 'feedback',
      description: 'A local simulation shows pending, failure, retry, and success without any network request.',
      descriptionZh: '用本地模拟演示等待、失败、重试和成功，不发送请求。',
      technique: 'Explicit submit states, a cancellable timer, and a live region outside the busy form',
      techniqueZh: '管理提交状态，卸载时清除模拟计时器，在忙碌表单外播报进度和结果。',
      tags: ['async', 'form', 'pending', 'retry', 'success'], difficulty: 'intermediate',
      demo: { type: 'custom', hint: 'Submit once, then retry after the simulated error.' },
      interactionZh: '提交后等待模拟失败，再点“重试”。',
    }, submitMarkup, setupSubmit),
  ];
})();
