(() => {
  'use strict';

  const widths = [['auto', '自适应'], ['320', '320 px'], ['240', '240 px']];
  const accents = [['auto', '默认'], ['blue', '蓝'], ['pine', '松绿'], ['berry', '莓红']];
  const accentTokens = ['--sl-accent', '--sl-on-accent', '--sl-tint', '--sl-on-tint'];
  const styleAccents = {
    blue: { light: ['#2653b4', '#fff', '#dfe9ff', '#193d82'], dark: ['#abc2ff', '#151f3a', '#293e67', '#e4ecff'] },
    pine: { light: ['#14614e', '#fff', '#dcf3e7', '#154836'], dark: ['#a0e2c0', '#142e22', '#243f34', '#daf6e7'] },
    berry: { light: ['#86465f', '#fff', '#fae5ed', '#672640'], dark: ['#f7bbd1', '#381827', '#4c2c3b', '#ffe8f0'] },
  };

  function node(tag, className = '', text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function field(label, options, onChange, previewId, signal) {
    const wrapper = node('label', 'workbench-field');
    const input = node('select');
    if (previewId) input.setAttribute('aria-controls', previewId);
    for (const [value, name] of options) input.add(new Option(name, value));
    input.addEventListener('change', () => onChange(input.value), { signal });
    wrapper.append(node('span', '', label), input);
    return wrapper;
  }

  function setOption(preview, key, value) {
    if (value === 'auto') delete preview.dataset[key];
    else preview.dataset[key] = value;
  }

  function backgroundLuminance(value) {
    const color = value.trim();
    let channels;
    if (/^#[\da-f]{6}$/i.test(color)) {
      channels = color.match(/[\da-f]{2}/gi).map(part => parseInt(part, 16));
    } else {
      const match = color.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
      if (!match) return 1;
      channels = match.slice(1, 4).map(Number);
    }
    return channels.reduce((sum, channel, index) => {
      const part = channel / 255;
      const linear = part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      return sum + [0.2126, 0.7152, 0.0722][index] * linear;
    }, 0);
  }

  function adjustedAccent(value, backgrounds, dark) {
    const color = value.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i)?.slice(1).map(part => parseInt(part, 16));
    if (!color) return value;
    const lum = channels => channels.reduce((sum, channel, index) => {
      const part = channel / 255;
      const linear = part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      return sum + [0.2126, 0.7152, 0.0722][index] * linear;
    }, 0);
    const colors = backgrounds.flatMap(background => {
      const match = background.trim().match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
      return match ? [match.slice(1).map(part => parseInt(part, 16))] : [];
    });
    if (!colors.length) return value;
    for (let iteration = 0; iteration < 24; iteration += 1) {
      const valueLuminance = lum(color);
      const usable = colors.every(background => {
        const backgroundLuminance = lum(background);
        return (Math.max(valueLuminance, backgroundLuminance) + 0.05) / (Math.min(valueLuminance, backgroundLuminance) + 0.05) >= 4.5;
      });
      if (usable) break;
      color.forEach((channel, index) => { color[index] = Math.round(dark ? channel + (255 - channel) * 0.12 : channel * 0.88); });
    }
    return `#${color.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
  }

  function styleAccent(stage, lab) {
    const original = accentTokens.map(token => [stage.style.getPropertyValue(token), stage.style.getPropertyPriority(token)]);
    return value => {
      // A sample can deliberately use a different color scheme than the drawer.
      const dark = backgroundLuminance(getComputedStyle(stage).getPropertyValue('--sl-canvas')) < 0.36;
      const colors = value === 'auto' ? null : styleAccents[value][dark ? 'dark' : 'light'];
      accentTokens.forEach((token, index) => {
        const [previous, priority] = original[index];
        if (colors && index === 0) stage.style.setProperty(token, adjustedAccent(colors[index], [getComputedStyle(stage).getPropertyValue('--sl-canvas'), getComputedStyle(stage).getPropertyValue('--sl-surface')], dark));
        else if (colors) stage.style.setProperty(token, colors[index]);
        else if (previous) stage.style.setProperty(token, previous, priority);
        else stage.style.removeProperty(token);
      });
      setOption(stage, 'wbPreset', value);
      lab?.refreshTokens?.(stage);
    };
  }

  function sourceControls(parent, disclosure, exporter, format, signal) {
    const css = format === 'CSS';
    const bar = node('div', 'workbench-source-bar');
    const copy = node('button', 'text-action workbench-copy', `复制 ${format}`);
    const hint = node('span', 'workbench-hint', css ? '当前预览的 17 个样式变量' : '可独立运行的示例');
    const status = node('span', 'workbench-status');
    const active = () => !signal.aborted && copy.isConnected;
    let output;
    let copying = false;
    let keptFocus = false;

    copy.type = 'button';
    status.setAttribute('role', 'status');
    bar.append(copy, hint, status);
    parent.append(bar);

    copy.addEventListener('blur', () => { keptFocus = false; }, { signal });
    copy.addEventListener('click', async () => {
      if (copying) return;
      copying = true;
      keptFocus = document.activeElement === copy;
      copy.setAttribute('aria-busy', 'true');
      status.textContent = '';
      if (output && document.activeElement !== output) {
        output.remove();
        output = undefined;
      }
      try {
        const source = exporter();
        const text = typeof source === 'string' ? source : await source;
        if (!active()) return;
        if (typeof text !== 'string' || !text.trim()) throw new Error('Empty source');
        try {
          await navigator.clipboard.writeText(text);
          if (active()) status.textContent = css ? '已复制样式 CSS' : '已复制，可存为 .html';
        } catch {
          if (!active()) return;
          if (!output) {
            output = node('textarea', 'workbench-source');
            output.setAttribute('aria-label', css ? '样式变量 CSS' : '可独立运行的 HTML');
            output.readOnly = true;
            output.spellcheck = false;
            output.rows = 7;
            parent.append(output);
          }
          output.value = text;
          const canFocus = keptFocus && disclosure.open && document.hasFocus() && document.activeElement === copy;
          if (canFocus) {
            output.focus();
            output.select();
          }
          status.textContent = canFocus ? `已选中 ${format}，请手动复制` : `请在下方手动复制 ${format}`;
        }
      } catch {
        if (active()) status.textContent = `暂时无法读取 ${format}，请重试`;
      } finally {
        copying = false;
        copy.removeAttribute('aria-busy');
      }
    }, { signal });
  }

  function mount(host, preview, entry) {
    const controller = new AbortController();
    const { signal } = controller;
    const lab = window.SIMPUI_STYLE_LAB;
    const stage = entry.styleId && (preview.matches('.style-lab') ? preview : preview.querySelector(':scope > .style-lab'));
    const copyCss = stage && typeof lab?.exportTokens === 'function';
    const copyHtml = !entry.styleId && typeof entry.source === 'function';
    const disclosure = node('details', 'workbench');
    const title = node('summary', '', copyCss ? '调整样式 / 复制 CSS' : copyHtml ? '调整预览 / 复制 HTML' : '调整预览');
    const panel = node('div', 'workbench-panel');
    const settings = node('div', 'workbench-settings');
    settings.append(field('预览宽度', widths, value => setOption(preview, 'wbWidth', value), preview.id, signal));
    const setAccent = stage ? styleAccent(stage, lab) : null;
    if (setAccent) {
      settings.append(field('强调色', accents, setAccent, preview.id, signal));
    } else if (!entry.styleId && (entry.category !== 'visual' || entry.demo?.variant === 'dots')) {
      settings.append(field('强调色', accents, value => setOption(preview, 'wbAccent', value), preview.id, signal));
    }
    panel.append(settings);
    if (copyCss) sourceControls(panel, disclosure, () => lab.exportTokens(stage), 'CSS', signal);
    if (copyHtml) sourceControls(panel, disclosure, () => entry.source(), 'HTML', signal);
    disclosure.append(title, panel);
    host.replaceChildren(disclosure);
    preview.classList.add('workbench-preview');

    return () => {
      controller.abort();
      disclosure.remove();
      preview.classList.remove('workbench-preview');
      delete preview.dataset.wbWidth;
      delete preview.dataset.wbAccent;
      setAccent?.('auto');
    };
  }

  window.SIMPUI_WORKBENCH = { mount };
})();
