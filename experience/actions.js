(() => {
  const work = window.simpuiWork;
  if (!work) return;

  const status = document.querySelector('.work-status');
  let copyField;
  let action = 0;

  function announce(message) {
    if (status) status.textContent = message;
  }

  function clearCopyField() {
    copyField?.remove();
    copyField = null;
  }

  function download() {
    const art = document.getElementById('work-svg');
    if (!art || !window.simpuiDraw) throw new Error('No artwork');
    const print = art.cloneNode(true);
    window.simpuiDraw(print, work.get(), { phase: 'finish', progress: 1, exportMode: true });
    print.removeAttribute('tabindex');
    print.removeAttribute('aria-hidden');
    const { width, height } = print.viewBox.baseVal;
    if (width > 0 && height > 0) {
      print.setAttribute('width', width);
      print.setAttribute('height', height);
    }

    const source = new XMLSerializer().serializeToString(print);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simpui-contours.svg';
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('已发起图版下载');
  }

  function showCopyField(url, button) {
    announce('请手动复制链接');
    copyField = document.createElement('input');
    copyField.type = 'url';
    copyField.size = 18;
    copyField.readOnly = true;
    copyField.value = url;
    copyField.setAttribute('aria-label', '作品分享链接');
    copyField.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      clearCopyField();
      announce('');
      button.focus();
    });
    (status || button).after(copyField);
    copyField.focus();
    copyField.select();
  }

  async function share(button, request) {
    const url = work.shareURL();
    try {
      await navigator.clipboard.writeText(url);
      if (request === action) announce('已复制作品链接');
    } catch {
      if (request === action) showCopyField(url, button);
    }
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-export-work], [data-share-work], [data-reset-work]');
    if (!button) return;
    const request = ++action;
    clearCopyField();
    if (button.hasAttribute('data-export-work')) {
      try { download(); }
      catch { announce('图版下载失败，请重试'); }
    } else if (button.hasAttribute('data-share-work')) {
      share(button, request);
    } else {
      work.reset();
      announce('已重置作品');
    }
  });
})();
