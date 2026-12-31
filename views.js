(() => {
  const icons = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
    chart: '<path d="M4 20h16M6 16v-4m6 4V8m6 8V4"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 8v8m6-8v5"/>',
    book: '<path d="M12 5v15M3 5a8.6 8.6 0 0 1 9 2 8.6 8.6 0 0 1 9-2v13a8.6 8.6 0 0 0-9 2 8.6 8.6 0 0 0-9-2Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
    left: '<path d="m14 6-6 6 6 6"/>',
    right: '<path d="m10 6 6 6-6 6"/>',
    down: '<path d="m6 10 6 6 6-6"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5 5-5-5 5-5"/>',
    settings: '<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v6m8 0v6m-7 0v6"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 8h16c0-2-2-3-2-8m-8 12a2.3 2.3 0 0 0 4 0"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M10 9v11"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="15" y="3" width="6" height="8" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/>',
    timeline: '<path d="M6 3v18m5-15h8m-8 6h6m-6 6h8"/><path d="M6 6h.01M6 12h.01M6 18h.01" stroke-width="4"/>',
    release: '<path d="M5 7h14v13H5zM3 4h18v3H3zM10 12h4"/>',
    comment: '<path d="M20 5H4v12h5l4 4v-4h7zM8 9h8m-8 4h5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
  };

  const icon = name => `<svg class="sv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
  const emblem = name => `<span class="sv-emblem">${icon(name)}</span>`;
  const header = (name, symbol, end = '') => `<header class="sv-head"><div class="sv-brand">${emblem(symbol)}<span class="sv-title">${name}</span></div>${end}</header>`;
  const status = '<p class="sv-sr" role="status" data-sv-status></p>';
  const notify = (stage, message) => { stage.querySelector('[data-sv-status]').textContent = message; };
  const focus = node => { node?.focus({ preventScroll: true }); };
  const pressed = (buttons, active) => buttons.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
  const enter = node => { node.dataset.svEnter = ''; };

  function app(root, entry, context, markup) {
    const stage = document.createElement('div');
    stage.className = 'sv-app';
    stage.dataset.view = entry.id.slice(5);
    if (context?.reducedMotion) stage.dataset.svReduced = '';
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', `${entry.nameZh}示例`);
    stage.innerHTML = markup;
    root.replaceChildren(stage);
    return stage;
  }

  function mountInbox(root, entry, context) {
    const letters = [
      { author: '林澄', title: '展签初稿', time: '10:24', body: '三套展签已排好。请先核对作品名和年份。', tone: 'blue' },
      { author: '周雨', title: '周五布展', time: '09:10', body: '场地九点开放。从东门进，展架在库房。', tone: 'peach', unread: true },
      { author: '许禾', title: '纸样确认', time: '昨天', body: '青灰纸样已到。下午可以在工作台看实物。', tone: 'green', unread: true },
    ];
    const stage = app(root, entry, context, `
      ${header('收件箱', 'mail', '<span class="sv-meta" data-unread></span>')}
      <div class="sv-inbox">
        <ul class="sv-letter-list" aria-label="来信">${letters.map((letter, index) => `
          <li><button type="button" class="sv-letter" data-letter="${index}">
            <span class="sv-avatar" data-tone="${letter.tone}" aria-hidden="true">${letter.author[0]}</span>
            <span class="sv-letter-copy"><strong>${letter.title}</strong><span>${letter.author}</span></span>
            <span class="sv-letter-indicator" aria-hidden="true"></span>
          </button></li>`).join('')}</ul>
        <article class="sv-message" aria-label="来信详情">
          <p class="sv-meta sv-byline"></p>
          <h4 class="sv-heading"></h4>
          <p class="sv-letter-body"></p>
          <button type="button" class="sv-button sv-pin" aria-pressed="false">${icon('star')}标星</button>
        </article>
      </div>${status}`);
    const buttons = [...stage.querySelectorAll('.sv-letter')];
    const byline = stage.querySelector('.sv-byline');
    const title = stage.querySelector('.sv-heading');
    const body = stage.querySelector('.sv-letter-body');
    const unread = stage.querySelector('[data-unread]');
    const pin = stage.querySelector('.sv-pin');
    let active = 0;

    function render() {
      const letter = letters[active];
      buttons.forEach((button, index) => {
        const { title, author, unread, pinned } = letters[index];
        if (index === active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
        button.dataset.unread = Boolean(unread);
        button.dataset.pinned = Boolean(pinned);
        button.setAttribute('aria-label', `${title}，${author}${unread ? '，未读' : ''}${pinned ? '，已标星' : ''}`);
      });
      unread.textContent = `未读 ${letters.filter(item => item.unread).length}`;
      byline.textContent = `${letter.author} · ${letter.time}`;
      title.textContent = letter.title;
      body.textContent = letter.body;
      pin.setAttribute('aria-pressed', String(Boolean(letter.pinned)));
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (index === active) return;
      active = index;
      letters[active].unread = false;
      render();
      notify(stage, `已打开「${letters[active].title}」`);
    }));
    pin.addEventListener('click', () => {
      const letter = letters[active];
      letter.pinned = !letter.pinned;
      render();
      notify(stage, letter.pinned ? `已标星「${letter.title}」` : `已取消「${letter.title}」的标星`);
    });
    render();
  }

  function mountDashboard(root, entry, context) {
    const periods = [
      { start: 15, amounts: [108, 126, 116, 161, 148, 212, 189] },
      { start: 8, amounts: [90, 106, 143, 125, 163, 187, 157] },
    ];
    const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
    const format = new Intl.NumberFormat('zh-CN');
    const stage = app(root, entry, context, `
      ${header('书店客流', 'chart', `<div class="sv-segment" role="group" aria-label="到访统计周期">
        <button type="button" data-period="0" aria-pressed="true">本周</button><button type="button" data-period="1" aria-pressed="false">上周</button>
      </div>`)}
      <dl class="sv-metrics"><div><dt>到访合计</dt><dd data-total></dd></div><div><dt>单日峰值</dt><dd data-peak></dd></div></dl>
      <div class="sv-chart" role="group" aria-label="每日到访，标尺从零到二百四十人"></div>
      <p class="sv-chart-caption" role="status"></p>`);
    const switches = [...stage.querySelectorAll('[data-period]')];
    const chart = stage.querySelector('.sv-chart');
    const caption = stage.querySelector('.sv-chart-caption');
    let period = 0;

    function render() {
      const { start, amounts } = periods[period];
      const date = index => `06/${String(start + index).padStart(2, '0')}`;
      const peak = Math.max(...amounts);
      stage.querySelector('[data-total]').textContent = format.format(amounts.reduce((sum, amount) => sum + amount, 0));
      stage.querySelector('[data-peak]').textContent = format.format(peak);
      chart.innerHTML = amounts.map((amount, index) => `
        <button class="sv-bar-button" type="button" aria-label="${date(index)}，周${weekdays[index]}，${amount} 人" aria-pressed="false">
          <span class="sv-bar-track" aria-hidden="true"><span class="sv-bar" style="--sv-value:${(amount / 240) * 100}%"></span></span>
          <span class="sv-tick" aria-hidden="true">${weekdays[index]}</span>
        </button>`).join('');
      const bars = [...chart.querySelectorAll('button')];
      const select = index => {
        pressed(bars, bars[index]);
        caption.textContent = `${date(index)} · ${amounts[index]} 人到访`;
      };
      bars.forEach((button, index) => button.addEventListener('click', () => select(index)));
      select(amounts.indexOf(peak));
    }

    switches.forEach((button, index) => button.addEventListener('click', () => {
      if (period === index) return;
      period = index;
      pressed(switches, button);
      render();
    }));
    render();
  }

  function mountBoard(root, entry, context) {
    const lanes = ['待办', '进行中', '完成'];
    const tasks = [
      { name: '印邀请函', owner: '许禾', lane: 0 },
      { name: '校对展签', owner: '林澄', lane: 1 },
      { name: '预约场地', owner: '周雨', lane: 2 },
    ];
    const stage = app(root, entry, context, `
      ${header('展览筹备', 'board', `<span class="sv-meta">${tasks.length} 项任务</span>`)}
      <div class="sv-board">${lanes.map((lane, index) => `
        <div class="sv-lane" data-lane="${index}">
          <div class="sv-lane-title"><span class="sv-dot" aria-hidden="true"></span><strong>${lane}</strong><span class="sv-lane-count"></span></div>
          <ul aria-label="${lane}任务"></ul>
          <p class="sv-lane-empty">暂无任务</p>
        </div>`).join('')}</div>
      <label class="sv-move"><span data-task></span><select class="sv-select">${lanes.map((lane, index) => `<option value="${index}">${lane}</option>`).join('')}</select></label>${status}`);
    const columns = [...stage.querySelectorAll('.sv-lane')];
    const lists = columns.map(column => column.querySelector('ul'));
    const destination = stage.querySelector('select');
    const taskLabel = stage.querySelector('[data-task]');
    let active = 1;

    const cards = tasks.map((task, index) => {
      const item = document.createElement('li');
      item.innerHTML = `<button type="button" class="sv-task" aria-label="${task.name}，${task.owner}负责"><strong>${task.name}</strong><span class="sv-avatar" aria-hidden="true">${task.owner[0]}</span></button>`;
      const button = item.firstElementChild;
      button.addEventListener('click', () => { active = index; selectTask(); });
      lists[task.lane].append(item);
      return button;
    });

    function selectTask() {
      pressed(cards, cards[active]);
      taskLabel.textContent = `移动「${tasks[active].name}」至`;
      destination.value = tasks[active].lane;
    }

    function updateColumns() {
      columns.forEach((column, index) => {
        const count = lists[index].children.length;
        column.querySelector('.sv-lane-count').textContent = count;
        column.querySelector('.sv-lane-empty').hidden = count > 0;
      });
    }

    destination.addEventListener('change', () => {
      const lane = Number(destination.value);
      const task = tasks[active];
      if (lane === task.lane) return;
      task.lane = lane;
      lists[lane].append(cards[active].parentElement);
      updateColumns();
      notify(stage, `「${task.name}」已移至${lanes[lane]}`);
    });
    selectTask();
    updateColumns();
  }

  let serial = 0;

  function mountOnboarding(root, entry, context) {
    const defaults = { name: '海边书房', reminder: '工作日' };
    const draft = { ...defaults };
    const labels = ['命名', '提醒', '确认'];
    const errorId = `sv-name-error-${++serial}`;
    const stage = app(root, entry, context, `
      ${header('建立阅读空间', 'book', '<span class="sv-meta" data-step-count></span>')}
      <ol class="sv-steps" aria-label="创建进度"></ol>
      <form class="sv-wizard" novalidate></form>`);
    const track = stage.querySelector('.sv-steps');
    const counter = stage.querySelector('[data-step-count]');
    const form = stage.querySelector('form');
    let step = 0;

    function render(moveFocus = false) {
      const done = step === labels.length;
      counter.textContent = done ? '已完成' : `${step + 1} / ${labels.length}`;
      track.innerHTML = labels.map((label, index) => `
        <li ${index === step ? 'aria-current="step"' : ''} data-complete="${index < step}">
          <span class="sv-step-number" aria-hidden="true">${index < step ? icon('check') : index + 1}</span><span>${label}</span>${index < step ? '<span class="sv-sr">，已完成</span>' : ''}
        </li>`).join('');
      const pages = [
        `<label class="sv-field"><span>空间名称</span><input type="text" name="space" required maxlength="18" aria-describedby="${errorId}"></label>
          <p class="sv-error" id="${errorId}" role="status"></p>`,
        `<fieldset class="sv-reminders"><legend>提醒频率</legend><div class="sv-options">${['不提醒', '工作日', '每天'].map(option =>
          `<label><input type="radio" name="reminder" value="${option}" ${option === draft.reminder ? 'checked' : ''}><span>${option}</span></label>`).join('')}</div></fieldset>`,
        '<dl class="sv-review"><div><dt>空间名称</dt><dd data-space></dd></div><div><dt>提醒频率</dt><dd data-reminder></dd></div></dl>',
        `<div class="sv-wizard-ready">${emblem('check')}<p><strong data-space></strong>已创建</p></div>`,
      ];
      form.innerHTML = `<div class="sv-wizard-page">
        <h4 class="sv-heading" tabindex="-1">${['给空间取个名字', '设置阅读提醒', '核对空间设置', '阅读空间已就绪'][step]}</h4>
        ${pages[step]}
        <div class="sv-wizard-actions">
          ${step > 0 && !done ? '<button type="button" class="sv-button" data-back>上一步</button>' : ''}
          <button type="${done ? 'button' : 'submit'}" class="sv-button sv-primary" ${done ? 'data-restart' : ''}>${done ? '重新开始' : step === 2 ? '创建空间' : `下一步 ${icon('arrow')}`}</button>
        </div>
      </div>`;
      if (step === 0) form.elements.space.value = draft.name;
      const name = form.querySelector('[data-space]');
      if (name) name.textContent = draft.name;
      if (step === 2) form.querySelector('[data-reminder]').textContent = draft.reminder;
      if (moveFocus) {
        enter(form.firstElementChild);
        focus(form.querySelector('h4'));
      }
    }

    form.addEventListener('input', event => {
      if (event.target.name !== 'space') return;
      draft.name = event.target.value;
      event.target.removeAttribute('aria-invalid');
      form.querySelector('.sv-error').textContent = '';
    });
    form.addEventListener('change', event => {
      if (event.target.name === 'reminder') draft.reminder = event.target.value;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (step === 0) {
        const field = form.elements.space;
        if (!field.value.trim()) {
          field.setAttribute('aria-invalid', 'true');
          form.querySelector('.sv-error').textContent = '请输入空间名称。';
          focus(field);
          return;
        }
        draft.name = field.value.trim();
      }
      if (step < labels.length) { step++; render(true); }
    });
    form.addEventListener('click', event => {
      if (event.target.closest('[data-back]')) { step--; render(true); }
      if (event.target.closest('[data-restart]')) { Object.assign(draft, defaults); step = 0; render(true); }
    });
    render();
  }

  function mountCalendar(root, entry, context) {
    const weeks = [
      { start: 15, events: {
        0: [['10:00', '周会', '工作室']],
        2: [['10:30', '走场彩排', '展厅'], ['15:00', '检查灯光', '展厅']],
        4: [['09:00', '周五布展', '东门']],
      } },
      { start: 22, events: {
        0: [['10:00', '周会', '工作室']],
        2: [['14:00', '媒体预览', '展厅']],
        5: [['11:00', '市集开场', '中庭']],
      } },
    ];
    const days = ['一', '二', '三', '四', '五', '六', '日'];
    const stage = app(root, entry, context, `
      ${header('工作室排期', 'calendar', '<span class="sv-meta" aria-hidden="true">06 / 2026</span>')}
      <div class="sv-calendar">
        <div class="sv-week">
          <div class="sv-week-head">
            <h4 class="sv-heading"></h4>
            <div class="sv-week-nav" role="group" aria-label="翻周">
              <button class="sv-button sv-icon-button" type="button" aria-label="上一周">${icon('left')}</button>
              <button class="sv-button sv-icon-button" type="button" aria-label="下一周">${icon('right')}</button>
            </div>
          </div>
          <div class="sv-days" role="group" aria-label="选择日期">${days.map(day => `
            <button type="button" class="sv-day">
              <span class="sv-day-label" aria-hidden="true">${day}</span><strong aria-hidden="true"></strong><span aria-hidden="true" class="sv-day-dot"></span>
            </button>`).join('')}</div>
        </div>
        <div class="sv-agenda"><h4 class="sv-heading"></h4><ul class="sv-events"></ul></div>
      </div>${status}`);
    const buttons = [...stage.querySelectorAll('.sv-day')];
    const [previous, next] = stage.querySelectorAll('.sv-week-nav button');
    const weekTitle = stage.querySelector('.sv-week-head h4');
    const agendaTitle = stage.querySelector('.sv-agenda h4');
    const events = stage.querySelector('.sv-events');
    let week = 0;
    let day = 2;

    function render(announce = false) {
      const { start, events: items } = weeks[week];
      weekTitle.textContent = `6月 ${start}–${start + 6}日`;
      previous.setAttribute('aria-disabled', String(week === 0));
      next.setAttribute('aria-disabled', String(week === weeks.length - 1));
      pressed(buttons, buttons[day]);
      buttons.forEach((button, index) => {
        const count = items[index]?.length ?? 0;
        button.querySelector('strong').textContent = start + index;
        button.dataset.hasEvents = count > 0;
        button.setAttribute('aria-label', `6月${start + index}日，星期${days[index]}，${count} 项日程`);
      });
      const date = `${start + day}日 · 周${days[day]}`;
      const appointments = items[day] ?? [];
      agendaTitle.textContent = date;
      events.innerHTML = appointments.length ? appointments.map(([time, title, place]) => `
        <li><time datetime="2026-06-${start + day}T${time}">${time}</time><strong>${title}</strong><span class="sv-meta">${place}</span></li>`).join('')
        : '<li class="sv-event-empty">这一天没有安排</li>';
      if (announce) notify(stage, `6月${date}，${appointments.length ? `${appointments.length} 项日程` : '没有安排'}`);
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => { day = index; render(true); }));
    previous.addEventListener('click', () => { if (week > 0) { week--; render(true); } });
    next.addEventListener('click', () => { if (week < weeks.length - 1) { week++; render(true); } });
    render();
  }

  function mountSettings(root, entry, context) {
    const groups = {
      notifications: { label: '通知偏好', icon: 'bell' },
      display: { label: '显示布局', icon: 'layout' },
    };
    const preferences = { digest: true, mentions: false, density: 'comfortable' };
    const stage = app(root, entry, context, `
      <header class="sv-head sv-settings-head"><div class="sv-brand">
        ${emblem('settings')}
        <button type="button" class="sv-button sv-icon-button sv-settings-back" aria-label="返回空间设置" hidden>${icon('back')}</button>
        <h4 class="sv-title" tabindex="-1"></h4>
      </div><span class="sv-meta" data-settings-path></span></header>
      <div class="sv-settings-page"></div>`);
    const title = stage.querySelector('h4');
    const path = stage.querySelector('[data-settings-path]');
    const symbol = stage.querySelector('.sv-emblem');
    const back = stage.querySelector('.sv-settings-back');
    const page = stage.querySelector('.sv-settings-page');
    const densityName = () => preferences.density === 'compact' ? '紧凑' : '舒适';
    let current = null;

    function render(restore) {
      title.textContent = current ? groups[current].label : '空间设置';
      path.textContent = current ? '空间设置 /' : '我的工作台';
      symbol.hidden = Boolean(current);
      back.hidden = !current;
      stage.dataset.density = preferences.density;
      const row = (key, label, detail) => `<label class="sv-preference">
        <span><strong>${label}</strong><span class="sv-meta">${detail}</span></span>
        <input type="checkbox" role="switch" name="${key}" aria-label="${label}" ${preferences[key] ? 'checked' : ''}>
      </label>`;
      if (current === 'notifications') {
        page.innerHTML = `<div class="sv-settings-list">${row('digest', '每周摘要', '汇总本周动态')}${row('mentions', '提及提醒', '有人提及你时提醒')}</div>`;
      } else if (current === 'display') {
        page.innerHTML = `<div class="sv-settings-list"><label class="sv-preference"><span><strong>列表密度</strong>
          <span class="sv-meta">调整设置页的行距</span></span><select class="sv-select" name="density">
          <option value="comfortable">舒适</option><option value="compact">紧凑</option></select></label>
          <div class="sv-density-preview" aria-hidden="true"><span></span><span></span><span></span></div></div>`;
        page.querySelector('select').value = preferences.density;
      } else {
        const count = Number(preferences.digest) + Number(preferences.mentions);
        const summaries = { notifications: `${count} 项开启`, display: densityName() };
        page.innerHTML = `<ul class="sv-settings-list">${Object.entries(groups).map(([key, group]) => `
          <li><button type="button" class="sv-settings-row" data-open="${key}">${emblem(group.icon)}
            <strong>${group.label}</strong><span class="sv-meta">${summaries[key]}</span>${icon('right')}
          </button></li>`).join('')}</ul>`;
      }
      if (restore || current) {
        enter(page.firstElementChild);
        focus(restore ? page.querySelector(`[data-open="${restore}"]`) : title);
      }
    }

    page.addEventListener('click', event => {
      const button = event.target.closest('[data-open]');
      if (button) { current = button.dataset.open; render(); }
    });
    page.addEventListener('change', event => {
      const field = event.target;
      if (field.name === 'density') stage.dataset.density = preferences.density = field.value;
      if (field.name === 'digest' || field.name === 'mentions') preferences[field.name] = field.checked;
    });
    back.addEventListener('click', () => { const parent = current; current = null; render(parent); });
    render();
  }

  function mountBento(root, entry, context) {
    const tasks = ['确认展位', '清点展品', '张贴价签'];
    const stage = app(root, entry, context, `
      ${header('市集工作台', 'grid', '<span class="sv-meta">布展日</span>')}
      <div class="sv-bento">
        <div class="sv-tile sv-bento-tasks">
          <h4 class="sv-heading">布展清单</h4>
          <ul>${tasks.map((task, index) => `<li><label><input type="checkbox" ${index === 0 ? 'checked' : ''}><span>${task}</span></label></li>`).join('')}</ul>
          <svg class="sv-awning" viewBox="0 0 108 88" aria-hidden="true" focusable="false"><path d="M7 39 25 11h58l18 28v8a12 12 0 0 1-24 0 12 12 0 0 1-24 0 12 12 0 0 1-24 0 11 11 0 0 1-22 0Zm22 0L42 11m35 28L66 11M53 39V11m-34 46v22h69V57M7 79h94" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </div>
        <div class="sv-tile sv-bento-meter"><h4 class="sv-heading">就绪进度</h4><p></p><progress max="${tasks.length}" aria-label="布展就绪进度"></progress></div>
        <div class="sv-tile sv-bento-next"><h4 class="sv-heading">下一项</h4><p></p><button class="sv-button sv-icon-button" type="button" aria-label="定位下一项">${icon('arrow')}</button></div>
      </div>${status}`);
    const checkboxes = [...stage.querySelectorAll('input')];
    const progress = stage.querySelector('progress');
    const meter = stage.querySelector('.sv-bento-meter p');
    const nextTask = stage.querySelector('.sv-bento-next p');
    const jump = stage.querySelector('.sv-bento-next button');
    let next = 0;

    function render(announce = false) {
      const count = checkboxes.filter(input => input.checked).length;
      next = checkboxes.findIndex(input => !input.checked);
      progress.value = count;
      meter.textContent = `${count} / ${tasks.length}`;
      nextTask.textContent = next < 0 ? '可以开场了' : tasks[next];
      jump.hidden = next < 0;
      if (announce) notify(stage, next < 0 ? '所有布展任务已完成' : `已完成 ${count} 项，下一项：${tasks[next]}`);
    }

    checkboxes.forEach(input => input.addEventListener('change', () => render(true)));
    jump.addEventListener('click', () => focus(checkboxes[next]));
    render();
  }

  function mountActivity(root, entry, context) {
    const groups = [
      { date: '06月18日', iso: '2026-06-18', events: [
        { type: 'release', time: '16:20', title: '发布 v1.4', note: '首页改为按风格浏览，详情可直接试玩。' },
        { type: 'comment', time: '11:45', title: '通过移动端评审', note: '三种手机宽度的导航、字号和键盘顺序已核对。' },
      ] },
      { date: '06月17日', iso: '2026-06-17', events: [
        { type: 'release', time: '15:30', title: '发布 v1.3', note: '增加了两组对照样例，筛选项也可用键盘操作。' },
      ] },
    ];
    const stage = app(root, entry, context, `
      ${header('项目动态', 'timeline', '<span class="sv-meta" data-event-count></span>')}
      <div class="sv-segment sv-log-filters" role="group" aria-label="动态类型">
        <button type="button" data-filter="all" aria-pressed="true">全部</button>
        <button type="button" data-filter="release" aria-pressed="false">发布</button>
        <button type="button" data-filter="comment" aria-pressed="false">评审</button>
      </div>
      <div class="sv-log">${groups.map(group => `<div class="sv-log-day">
        <h4 class="sv-heading"><time datetime="${group.iso}">${group.date}</time></h4>
        <ol>${group.events.map(event => `<li data-event="${event.type}">
          <span class="sv-log-icon">${icon(event.type)}</span>
          <details><summary><strong>${event.title}</strong><time datetime="${group.iso}T${event.time}">${event.time}</time>${icon('down')}</summary><p>${event.note}</p></details>
        </li>`).join('')}</ol>
      </div>`).join('')}</div>${status}`);
    const filters = [...stage.querySelectorAll('[data-filter]')];
    const sections = [...stage.querySelectorAll('.sv-log-day')];
    const counter = stage.querySelector('[data-event-count]');

    function filter(key, announce = false) {
      let total = 0;
      sections.forEach(section => {
        let visible = 0;
        section.querySelectorAll('[data-event]').forEach(item => {
          item.hidden = key !== 'all' && item.dataset.event !== key;
          if (!item.hidden) visible++;
        });
        section.hidden = !visible;
        total += visible;
      });
      counter.textContent = `${total} 条记录`;
      if (announce) notify(stage, `显示 ${total} 条记录`);
    }

    filters.forEach(button => button.addEventListener('click', () => {
      pressed(filters, button);
      filter(button.dataset.filter, true);
    }));
    filter('all');
  }

  function markTerms(node, text, terms) {
    const comparable = text.toLowerCase();
    let offset = 0;
    while (offset < text.length) {
      const next = terms.map(term => ({ term, at: comparable.indexOf(term, offset) }))
        .filter(match => match.at >= 0).sort((a, b) => a.at - b.at || b.term.length - a.term.length)[0];
      if (!next) { node.append(text.slice(offset)); break; }
      if (next.at > offset) node.append(text.slice(offset, next.at));
      const mark = document.createElement('mark');
      mark.textContent = text.slice(next.at, next.at + next.term.length);
      node.append(mark);
      offset = next.at + next.term.length;
    }
  }

  function mountSearch(root, entry, context) {
    const assets = [
      { title: '潮汐海报', type: 'image', format: 'PNG', tag: '海报', art: 'tide', aliases: 'tide poster 海岸 蓝色', note: '一张用蓝色圆弧表现潮线的竖版海报。', size: '1200 × 1800 px' },
      { title: '展览说明', type: 'document', format: 'PDF', tag: '文档', art: 'paper', aliases: 'exhibition notes 指南', note: '给志愿者的布展流程、开场时间和场地说明。', size: '4 页' },
      { title: '落日明信片', type: 'image', format: 'PNG', tag: '插画', art: 'sunset', aliases: 'sunset postcard 海岸 橙色', note: '夕阳和海平线的双色明信片。', size: '1600 × 1000 px' },
    ];
    const stage = app(root, entry, context, `
      <div class="sv-search-list">
        ${header('素材库', 'folder', '<span class="sv-meta" role="status" data-result-count></span>')}
        <div class="sv-search" role="search" aria-label="查找素材">
          ${icon('search')}<input type="search" aria-label="搜索素材" placeholder="试搜「海岸」或「PNG」" autocomplete="off" spellcheck="false">
          <button type="button" class="sv-button sv-icon-button" aria-label="清空关键词" hidden>${icon('close')}</button>
        </div>
        <div class="sv-segment sv-search-filters" role="group" aria-label="素材类型">
          <button type="button" data-type="all" aria-pressed="true">全部</button>
          <button type="button" data-type="image" aria-pressed="false">图片</button>
          <button type="button" data-type="document" aria-pressed="false">文档</button>
        </div>
        <ul class="sv-results" aria-label="素材搜索结果"></ul>
        <div class="sv-no-results" hidden><p>没有符合条件的素材</p><button type="button" class="sv-button">清除筛选</button></div>
      </div>
      <div class="sv-asset-panel" hidden>
        ${header('素材预览', 'folder')}
        <article class="sv-asset-body"></article>
        <div class="sv-asset-actions"><button type="button" class="sv-button sv-asset-back">${icon('back')}返回结果</button></div>
      </div>`);
    const search = stage.querySelector('input');
    const clear = stage.querySelector('.sv-search button');
    const filters = [...stage.querySelectorAll('[data-type]')];
    const results = stage.querySelector('.sv-results');
    const noResults = stage.querySelector('.sv-no-results');
    const counter = stage.querySelector('[data-result-count]');
    const list = stage.querySelector('.sv-search-list');
    const panel = stage.querySelector('.sv-asset-panel');
    const body = panel.querySelector('article');
    const normalize = value => value.normalize('NFKC').trim().toLowerCase();
    const thumb = asset => `<span class="sv-thumb" data-art="${asset.art}" aria-hidden="true"></span>`;
    let type = 'all';
    let opener;

    function open(asset, button) {
      opener = button;
      body.innerHTML = `${thumb(asset)}<div class="sv-asset-copy">
        <h4 class="sv-heading" tabindex="-1">${asset.title}</h4>
        <p class="sv-meta">${asset.format} · ${asset.size}</p><p>${asset.note}</p>
      </div>`;
      panel.hidden = false;
      list.hidden = true;
      enter(body);
      focus(body.querySelector('h4'));
    }

    function render() {
      const terms = normalize(search.value).split(/\s+/).filter(Boolean);
      const matches = assets.filter(asset => (type === 'all' || type === asset.type) && terms.every(term =>
        normalize(`${asset.title} ${asset.format} ${asset.tag} ${asset.aliases}`).includes(term)));
      clear.hidden = !search.value;
      counter.textContent = `${matches.length} 项素材`;
      noResults.hidden = Boolean(matches.length);
      results.hidden = !matches.length;
      results.replaceChildren(...matches.map(asset => {
        const item = document.createElement('li');
        item.innerHTML = `<button type="button" class="sv-result">${thumb(asset)}<span class="sv-result-copy"><strong></strong><span class="sv-meta"></span></span>${icon('right')}</button>`;
        const button = item.firstElementChild;
        markTerms(button.querySelector('strong'), asset.title, terms);
        markTerms(button.querySelector('.sv-meta'), `${asset.format} · ${asset.tag}`, terms);
        button.addEventListener('click', () => open(asset, button));
        return item;
      }));
    }

    search.addEventListener('input', render);
    clear.addEventListener('click', () => { search.value = ''; focus(search); render(); });
    filters.forEach(button => button.addEventListener('click', () => {
      type = button.dataset.type;
      pressed(filters, button);
      render();
    }));
    noResults.querySelector('button').addEventListener('click', () => {
      type = 'all';
      search.value = '';
      pressed(filters, filters[0]);
      focus(search);
      render();
    });
    panel.querySelector('button').addEventListener('click', () => {
      list.hidden = false;
      panel.hidden = true;
      focus(opener?.isConnected ? opener : search);
    });
    render();
  }

  window.SIMPUI_VIEW_CATALOG = [
    {
      id: 'view-list-detail', name: 'List–Detail Split', nameZh: '列表—详情分栏',
      description: 'Triage an inbox without losing the list while reading a message.',
      descriptionZh: '左边浏览来信，右边阅读正文。已读与标星即时同步回列表。',
      technique: 'Key selection, unread state, and bookmarks by message ID. Let both grid tracks shrink independently.',
      techniqueZh: '用同一条来信记录驱动列表标记和详情内容；用 aria-current 标记当前条目，两列采取可收缩的 minmax 网格。',
      interactionZh: '打开一封来信，再标星并切换来信。',
      tags: ['split view', 'master-detail', 'inbox', '双栏', '收件箱'], difficulty: 'intermediate', mount: mountInbox,
    },
    {
      id: 'view-dashboard', name: 'Analytics Dashboard', nameZh: '数据仪表盘',
      description: 'Compare two weeks of bookshop traffic and inspect individual days.',
      descriptionZh: '对照书店两周的到访趋势，点选图柱查看单日人数。',
      technique: 'Derive chart and metrics from one series, keep a fixed scale, and give chart points explicit keyboard controls.',
      techniqueZh: '图表和汇总指标从同一序列派生，切换周期仍共用纵轴标尺；图柱用带日期、数值标签的按钮实现键盘钻取。',
      interactionZh: '切换本周或上周，再选一天查看人数。',
      tags: ['dashboard', 'analytics', 'bar chart', '数据可视化', '指标'], difficulty: 'intermediate', mount: mountDashboard,
    },
    {
      id: 'view-kanban', name: 'Kanban Board', nameZh: '三栏任务看板',
      description: 'Move exhibition tasks between their workflow stages without dragging.',
      descriptionZh: '把展览任务在待办、进行中、完成之间流转，列计数即时更新。',
      technique: 'Treat the lane as task state. Move the same card node and leave focus on the destination control.',
      techniqueZh: '任务的单一状态决定归属列和计数；用下拉框移动现有卡片节点，操作后焦点留在下拉框，无需拖拽。',
      interactionZh: '选择任务，用底部下拉框将它移到另一列。',
      tags: ['kanban', 'tasks', 'workflow', '任务管理', '流转'], difficulty: 'intermediate', mount: mountBoard,
    },
    {
      id: 'view-onboarding', name: 'Onboarding Wizard', nameZh: '分步引导向导',
      description: 'Name a reading space, choose reminders, then review and create it.',
      descriptionZh: '为阅读空间命名、设置提醒，再核对并创建；返回时保留草稿。',
      technique: 'Keep form draft separate from step index. Validate before advancing and focus the new step heading.',
      techniqueZh: '步骤索引与表单草稿分离；推进前验证当前字段，每次切页把焦点交给新标题，用 aria-current="step" 标记步骤。',
      interactionZh: '按步骤创建空间，也可返回修改此前的选择。',
      tags: ['onboarding', 'wizard', 'multi-step form', '新手引导', '分步表单'], difficulty: 'intermediate', mount: mountOnboarding,
    },
    {
      id: 'view-calendar', name: 'Calendar & Agenda', nameZh: '周历与日程',
      description: 'Scan a week for bookings, pick a date, and see its agenda.',
      descriptionZh: '用周历快速定位有安排的日期，再查看当天的时间与地点。',
      technique: 'Share week and weekday selection between the date strip and agenda; preserve the weekday across week changes.',
      techniqueZh: '周索引和星期索引同时驱动选中日期与议程；翻周保留星期位置，空日有显式空态，边界按钮禁用操作但保留焦点。',
      interactionZh: '点日期查看安排，或用箭头翻到下一周。',
      tags: ['calendar', 'agenda', 'scheduler', '周视图', '排期'], difficulty: 'intermediate', mount: mountCalendar,
    },
    {
      id: 'view-settings', name: 'Nested Settings', nameZh: '分层设置',
      description: 'Drill into preferences, make changes, and see their summary on return.',
      descriptionZh: '从设置总览进入子页，修改通知与列表密度，返回后查看状态摘要。',
      technique: 'Separate subpage state from preferences, and return focus to the row that opened it.',
      techniqueZh: '子页路由与偏好状态分离；打开时聚焦子页标题，返回时恢复入口焦点，根页摘要从同一份偏好数据派生。',
      interactionZh: '进入通知或显示设置，修改选项后返回。',
      tags: ['nested settings', 'navigation stack', 'preferences', '偏好设置', '层级导航'], difficulty: 'intermediate', mount: mountSettings,
    },
    {
      id: 'view-bento', name: 'Bento Grid Workspace', nameZh: '便当式工作台',
      description: 'Three responsive tiles connect a setup checklist, its progress, and the next action.',
      descriptionZh: '清单、进度和下一项各占一块，同时从布展任务状态更新。',
      technique: 'Reflow named grid areas using container width while keeping DOM and keyboard order. Derive side tiles from the checklist.',
      techniqueZh: '用容器查询切换 Grid 区域编排，不重排 DOM 与焦点顺序；进度和下一项从清单派生，并可定位首个未完成任务。',
      interactionZh: '勾选布展任务，观察另外两块；用箭头定位下一项。',
      tags: ['bento', 'workspace', 'grid', 'container queries', '便当网格', '任务清单'], difficulty: 'intermediate', mount: mountBento,
    },
    {
      id: 'view-activity-log', name: 'Activity Timeline', nameZh: '活动时间线',
      description: 'Filter a dated project history and open individual event notes.',
      descriptionZh: '按日期浏览项目记录，筛选发布或评审，再展开条目查看原委。',
      technique: 'Group events semantically by time. Hide unmatched groups instead of remounting disclosure nodes.',
      techniqueZh: '用 time 标注时间并按日分组，details 保留原生展开与键盘行为；筛选时隐藏节点而非重建，保留展开状态。',
      interactionZh: '筛选动态类型，或展开一条记录。',
      tags: ['activity feed', 'audit log', 'timeline', 'changelog', '项目动态', '操作日志'], difficulty: 'beginner', mount: mountActivity,
    },
    {
      id: 'view-search-results', name: 'Faceted Search Results', nameZh: '筛选式搜索结果页',
      description: 'Combine keywords and media filters, then inspect an asset and return to the same results.',
      descriptionZh: '关键词与类型筛选可叠加，预览素材后可以回到原来的结果和焦点。',
      technique: 'Combine normalized query tokens with a type predicate, render matches as text nodes, and preserve the list during drill-in.',
      techniqueZh: '将归一化的关键词与类型条件求交，用文本节点及 mark 标出可见命中；预览时保留列表，返回恢复触发焦点。',
      interactionZh: '搜索「海岸」或「PNG」，试试叠加类型筛选。',
      tags: ['search results', 'faceted search', 'filtering', 'empty state', '素材库', '组合筛选'], difficulty: 'intermediate', mount: mountSearch,
    },
  ].map(entry => ({ ...entry, category: 'Views', categoryZh: '应用视图', demo: { type: 'custom' } }));
})();
