(() => {
  const root = document.querySelector('#scene-trace');
  if (!root) return;

  const svg = root.querySelector('.trace-svg');
  const channels = [...svg.querySelectorAll('[data-trace-channel]')];
  const count = svg.querySelector('[data-trace-count]');
  const description = svg.querySelector('#trace-svg-desc');
  const caption = root.querySelector('[data-trace-caption]');
  const feedback = root.querySelector('[data-trace-feedback]');
  let marks = [];

  function render(ids) {
    const active = new Set(Array.isArray(ids) ? ids : []);
    marks = channels.filter((channel) => {
      const marked = active.has(channel.dataset.traceChannel);
      channel.toggleAttribute('data-trace-marked', marked);
      return marked;
    });
    count.textContent = String(marks.length).padStart(2, '0');
    caption.textContent = marks.length ? `已记录：${marks.map((channel) => channel.dataset.traceName).join('、')}` : '尚无印记，也可带走空白回执。';
    description.textContent = `${count.textContent} 道印记`;
  }

  render(window.simpuiTraces?.());
  document.addEventListener('simpui:traces', (event) => render(event.detail?.ids));

  root.querySelector('[data-trace-download]').addEventListener('click', () => {
    const ticket = svg.cloneNode(true);
    ticket.setAttribute('width', '1120');
    ticket.setAttribute('height', '752');
    ticket.querySelector('#trace-svg-desc').textContent = caption.textContent;
    const source = new XMLSerializer().serializeToString(ticket);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simpui-trace.svg';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    feedback.textContent = '已发起下载 · simpui-trace.svg';
  });

  root.querySelector('[data-trace-copy]').addEventListener('click', async () => {
    const rows = marks.map((channel) => `${channel.querySelector('.trace-stamp').textContent} / ${channel.dataset.traceName}`);
    try {
      await navigator.clipboard.writeText(['SimpUI / 出站回执', ...(rows.length ? rows : ['尚无印记'])].join('\n'));
      feedback.textContent = '已复制回执文字';
    } catch {
      feedback.textContent = '剪贴板不可用，可下载图版';
    }
  });
})();
