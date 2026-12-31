(() => {
  'use strict';

  const widths = [['auto', '自适应'], ['320', '320 px'], ['240', '240 px']];
  const accents = [['auto', '默认'], ['blue', '蓝'], ['pine', '松绿'], ['berry', '莓红']];

  function node(tag, className = '', text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function field(label, options, onChange, previewId) {
    const wrapper = node('label', 'workbench-field');
    const input = node('select');
    if (previewId) input.setAttribute('aria-controls', previewId);
    for (const [value, name] of options) input.add(new Option(name, value));
    input.addEventListener('change', () => onChange(input.value));
    wrapper.append(node('span', '', label), input);
    return wrapper;
  }

  function setOption(preview, key, value) {
    if (value === 'auto') delete preview.dataset[key];
    else preview.dataset[key] = value;
  }

  function sourceControls(parent, entry, disclosure) {
    const bar = node('div', 'workbench-source-bar');
    const copy = node('button', 'text-action workbench-copy', '复制 HTML');
    const status = node('span', 'workbench-status');
    const output = node('textarea', 'workbench-source');
    let active = true;
    let copying = false;

    copy.type = 'button';
    status.setAttribute('role', 'status');
    output.setAttribute('aria-label', '可独立运行的 HTML');
    output.readOnly = true;
    output.spellcheck = false;
    output.rows = 7;
    output.hidden = true;
    bar.append(copy, status);
    parent.append(bar, output);

    copy.addEventListener('click', async () => {
      if (copying) return;
      copying = true;
      copy.setAttribute('aria-busy', 'true');
      status.textContent = '';
      try {
        const source = entry.source();
        const html = typeof source === 'string' ? source : await source;
        if (!active) return;
        if (typeof html !== 'string' || !html.trim()) throw new Error('Empty example');
        try {
          await navigator.clipboard.writeText(html);
          if (active) status.textContent = '已复制，可存为 .html';
        } catch {
          if (!active) return;
          output.value = html;
          output.hidden = false;
          const canFocus = disclosure.open && [copy, output].includes(document.activeElement);
          if (canFocus) {
            output.focus({ preventScroll: true });
            output.select();
          }
          status.textContent = canFocus ? '已选中文字，请手动复制' : '请在下方手动复制';
        }
      } catch {
        if (active) status.textContent = '暂时无法读取示例，请重试';
      } finally {
        copying = false;
        copy.removeAttribute('aria-busy');
      }
    });
    return () => { active = false; };
  }

  function mount(host, preview, entry) {
    const disclosure = node('details', 'workbench');
    const title = node('summary', '', typeof entry.source === 'function' ? '调整预览与获取代码' : '调整预览');
    const panel = node('div', 'workbench-panel');
    const settings = node('div', 'workbench-settings');
    settings.append(field('预览宽度', widths, value => setOption(preview, 'wbWidth', value), preview.id));
    if (entry.category !== 'visual' || entry.demo?.variant === 'dots') {
      settings.append(field('强调色', accents, value => setOption(preview, 'wbAccent', value), preview.id));
    }
    panel.append(settings);
    const disposeSource = typeof entry.source === 'function' ? sourceControls(panel, entry, disclosure) : null;
    disclosure.append(title, panel);
    host.replaceChildren(disclosure);
    preview.classList.add('workbench-preview');

    return () => {
      disposeSource?.();
      disclosure.remove();
      preview.classList.remove('workbench-preview');
      delete preview.dataset.wbWidth;
      delete preview.dataset.wbAccent;
    };
  }

  window.SIMPUI_WORKBENCH = { mount };
})();
