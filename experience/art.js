(() => {
  'use strict';

  const WIDTH = 960;
  const HEIGHT = 720;
  const STEP = 8;
  const COLS = WIDTH / STEP + 1;
  const ROWS = HEIGHT / STEP + 1;
  const POINTS = COLS * ROWS;
  const TAU = Math.PI * 2;
  const INK = '#192668';
  const RED = '#c63828';
  const PAPER = '#efede3';
  const DEFAULT = { x: 54, y: 46, depth: 56, density: 56, offset: 20, light: 36 };
  const peaks = [
    [-.49, .22, .26, .27, .97, -.38],
    [-.23, .15, .20, .35, .69, -.85],
    [.05, -.05, .27, .29, .68, .4],
    [.27, -.31, .29, .23, .97, -.35],
    [.48, -.09, .20, .27, .67, .5],
    [-.05, -.30, .34, .17, .31, -.21],
    [.21, .34, .28, .13, .34, -.4],
    [.64, .34, .12, .115, .50, -.38],
    [.75, .25, .056, .087, .23, -.45],
    [-.65, -.25, .074, .099, .30, -.39],
  ].map(([x, y, sx, sy, gain, angle]) => [x, y, sx, sy, gain, Math.cos(angle), Math.sin(angle)]);

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const round = n => Math.round(n * 10) / 10;
  const xy = ([x, y]) => `${round(x)} ${round(y)}`;
  const path = (d, attrs = '') => `<path d="${d}" ${attrs}/>`;
  const stroke = (color, width, opacity = 1) => `fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"`;
  const cross = (x, y, r) => `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`;
  const text = (x, y, value, attrs = '') => `<text x="${x}" y="${y}" ${attrs}>${value}</text>`;
  const margin = (value, start, end) => clamp((end - Math.abs(value)) / (end - start), 0, 1);

  function field({ x, y, depth }) {
    const data = new Float32Array(POINTS);
    const pullX = (x - 54) / 50;
    const pullY = (y - 46) / 50;
    const force = .2 + depth / 100;
    const ax = .03 + pullX * .66;
    const ay = -.10 + pullY * .61;
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const u = (i * STEP - 480) / 460;
        const v = (j * STEP - 358) / 326;
        const attract = Math.exp(-((u - ax) ** 2 + (v - ay) ** 2) * 5.8);
        const a = u - pullX * force * (.10 + .28 * attract) + .036 * Math.sin(v * 15 + u * 3) + .019 * Math.sin(v * 30 - u * 16);
        const b = v - pullY * force * (.09 + .29 * attract) + .043 * Math.sin(u * 14 - v * 2) + .016 * Math.cos(u * 24 + v * 12);
        let z = 0;
        for (let k = 0; k < peaks.length; k++) {
          const [px, py, sx, sy, gain, cos, sin] = peaks[k];
          const dx = a - px;
          const dy = b - py;
          z += gain * Math.exp(-(((dx * cos + dy * sin) / sx) ** 2 + ((dy * cos - dx * sin) / sy) ** 2));
        }
        const ridge = Math.sin(11 * a - 9 * b + 1.8 * Math.sin(5 * a + 4 * b));
        const envelope = margin(u, .74, 1.04) * margin(v, .68, .98);
        data[j * COLS + i] = (z * (1 + .051 * ridge) + attract * (.05 + .24 * force) * (.55 + .45 * z)) * envelope;
      }
    }
    return data;
  }

  const entry = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [], [[0, 2]], [[3, 2]], [[2, 3]], [[2, 0]], [], [[2, 1]], [[1, 3]], [[1, 0]], [[0, 3]]];
  const saddleA = [[0, 1], [2, 3]];
  const saddleB = [[0, 3], [1, 2]];

  function contourGraphs(data, count, min, spacing) {
    const grids = Array.from({ length: count }, () => ({ graph: new Map(), points: new Map() }));
    for (let j = 0; j < ROWS - 1; j++) {
      for (let i = 0; i < COLS - 1; i++) {
        const n = j * COLS + i;
        const a = data[n], b = data[n + 1], c = data[n + COLS + 1], d = data[n + COLS];
        const first = Math.max(0, Math.floor((Math.min(a, b, c, d) - min) / spacing) + 1);
        const last = Math.min(count - 1, Math.floor((Math.max(a, b, c, d) - min) / spacing));
        if (first > last) continue;
        const edges = [n, n + 1 + POINTS, n + COLS, n + POINTS];
        const u = i * STEP, v = j * STEP;
        const position = (e, level) => {
          if (e === 0) return [u + STEP * (level - a) / (b - a), v];
          if (e === 1) return [u + STEP, v + STEP * (level - b) / (c - b)];
          if (e === 2) return [u + STEP * (level - d) / (c - d), v + STEP];
          return [u, v + STEP * (level - a) / (d - a)];
        };
        for (let k = first; k <= last; k++) {
          const level = min + k * spacing;
          const mask = (a >= level) + 2 * (b >= level) + 4 * (c >= level) + 8 * (d >= level);
          if (!mask || mask === 15) continue;
          const { graph, points } = grids[k];
          const pairs = mask === 5 || mask === 10
            ? ((a + b + c + d >= level * 4) === (mask === 5) ? saddleA : saddleB)
            : entry[mask];
          for (const [s, t] of pairs) {
            const p = edges[s], q = edges[t];
            if (!points.has(p)) points.set(p, position(s, level));
            if (!points.has(q)) points.set(q, position(t, level));
            if (graph.has(p)) graph.get(p).push(q); else graph.set(p, [q]);
            if (graph.has(q)) graph.get(q).push(p); else graph.set(q, [p]);
          }
        }
      }
    }
    return grids;
  }

  function trace({ graph, points }) {
    const lines = [];
    while (graph.size) {
      const start = graph.keys().next().value;
      const line = [points.get(start)];
      let here = start, last = -1;
      do {
        const next = graph.get(here)?.find(p => p !== last);
        graph.delete(here);
        if (next === undefined) break;
        line.push(points.get(next));
        last = here;
        here = next;
      } while (here !== start);
      if (line.length > 4) lines.push({ line, closed: here === start });
    }
    return lines;
  }

  function simplify(points, from, to, output) {
    const [ax, ay] = points[from];
    const [bx, by] = points[to];
    const dx = bx - ax, dy = by - ay;
    const length = dx * dx + dy * dy;
    let far = .34 ** 2, split = -1;
    for (let i = from + 1; i < to; i++) {
      const x = points[i][0] - ax, y = points[i][1] - ay;
      const t = length ? clamp((x * dx + y * dy) / length, 0, 1) : 0;
      const distance = (x - dx * t) ** 2 + (y - dy * t) ** 2;
      if (distance > far) { far = distance; split = i; }
    }
    if (split < 0) { output.push(points[to]); return; }
    simplify(points, from, split, output);
    simplify(points, split, to, output);
  }

  function asPath(lines, closedOnly = false) {
    return lines.filter(({ closed }) => !closedOnly || closed).map(({ line, closed }) => {
      const points = [line[0]];
      simplify(line, 0, line.length - 1, points);
      if (closed) points.pop();
      return `M${points.map(xy).join(' ')}${closed ? 'Z' : ''}`;
    }).join('');
  }

  function buildTerrain(state) {
    const data = field(state);
    const total = Math.round(23 + state.density * .41);
    const min = .215;
    const max = data.reduce((a, b) => Math.max(a, b));
    const spacing = (max - min) / total;
    const grids = contourGraphs(data, total, min, spacing);
    const bands = [];
    for (let i = 0; i < total; i++) {
      const level = min + i * spacing;
      const lines = trace(grids[i]);
      const d = asPath(lines);
      if (d) bands.push({ d, lines, level, index: i % 5 === 0, plate: (i + 2) % 7 === 0 });
    }
    return { data, bands };
  }

  function gradients(data, x, y) {
    x /= STEP;
    y /= STEP;
    const i = clamp(Math.round(x), 1, COLS - 2);
    const j = clamp(Math.round(y), 1, ROWS - 2);
    const at = j * COLS + i;
    return [data[at + 1] - data[at - 1], data[at + COLS] - data[at - COLS]];
  }

  function relief(data, bands, azimuth) {
    const lightX = Math.sin(azimuth);
    const lightY = -Math.cos(azimuth);
    const edges = Array.from({ length: 5 }, () => []);
    for (const { lines, level } of bands) {
      if (level < .28) continue;
      for (const { line } of lines) {
        let bucket = -1;
        for (let i = 1; i < line.length; i++) {
          const [x, y] = line[i];
          const [gx, gy] = gradients(data, x, y);
          const facing = (gx * lightX + gy * lightY) / (Math.hypot(gx, gy) + .004);
          const next = clamp(Math.floor((facing + 1) * 2.5), 0, 4);
          edges[next].push(`${bucket === next ? 'L' : `M${xy(line[i - 1])}L`}${xy(line[i])}`);
          bucket = next;
        }
      }
    }
    return edges.map((parts, index) => path(parts.join(''), stroke(
      index > 2 ? INK : '#fffdf3',
      [2.8, 1.8, .7, 1.7, 3.3][index],
      [.97, .53, .2, .13, .25][index],
    ))).join('');
  }

  function stipple(data, azimuth) {
    const highlights = [], shadows = [];
    const lx = Math.sin(azimuth), ly = -Math.cos(azimuth);
    for (let row = 10; row < ROWS - 14; row++) {
      for (let col = 8; col < COLS - 8; col++) {
        if ((row + col) % 2) continue;
        const at = row * COLS + col;
        const z = data[at];
        if (z < .23 || z > 1.35) continue;
        const jitter = ((row * 1391 + col * 9173) % 41) / 41;
        const gx = data[at + 1] - data[at - 1];
        const gy = data[at + COLS] - data[at - COLS];
        const nx = gx / (Math.hypot(gx, gy) + .018);
        const ny = gy / (Math.hypot(gx, gy) + .018);
        const shade = nx * lx + ny * ly;
        if (Math.abs(shade) < .15 + jitter * .59) continue;
        const x = round(col * STEP + (jitter - .5) * 4);
        const y = round(row * STEP + (.5 - ((row * 2153 + col * 1487) % 47) / 47) * 4);
        const length = 1.2 + Math.abs(shade) * 4.5;
        (shade > 0 ? shadows : highlights).push(`M${x} ${y}l${round(nx * length)} ${round(ny * length)}`);
      }
    }
    return path(highlights.join(''), stroke('#fffef6', 1.25, .78)) + path(shadows.join(''), stroke(INK, .95, .36));
  }

  function grid() {
    const dots = [];
    for (let y = 92; y <= 612; y += 20) {
      for (let x = 80; x <= 880; x += 20) dots.push(`M${x} ${y}h.1`);
    }
    const rails = 'M62 126V76h50m736 0h50v50M62 558v50h50m736 0h50v-50';
    const ticks = Array.from({ length: 11 }, (_, i) => `M${80 + i * 80} 69v7m0 532v7`).join('');
    const elevationTicks = Array.from({ length: 7 }, (_, i) => `M55 ${102 + i * 80}h7m836 0h7`).join('');
    return `<g aria-hidden="true">${path(dots.join(''), `${stroke(INK, 1.1, .24)} stroke-linecap="round"`)}${path(rails, stroke(INK, 1.4, .67))}${path(ticks + elevationTicks, stroke(INK, 1, .32))}</g>`;
  }

  const GRID = grid();

  function mapMarks(data) {
    const marks = [];
    const quadrants = [[164, 347, 360, 515], [505, 157, 727, 342]];
    for (const [left, top, right, bottom] of quadrants) {
      let high = -1, sx = 0, sy = 0;
      for (let y = top; y < bottom; y += STEP) {
        for (let x = left; x < right; x += STEP) {
          const z = data[Math.round(y / STEP) * COLS + Math.round(x / STEP)];
          if (z > high) { high = z; sx = x; sy = y; }
        }
      }
      const upper = top < 200;
      const x = upper ? sx - 18 : sx + 18;
      const y = upper ? sy - 28 : sy + 31;
      const textX = upper ? x - 7 : x + 7;
      const anchor = upper ? 'end' : 'start';
      const label = `▲ ${Math.round(high * 960)}`;
      marks.push(`<g>${path(`M${sx} ${sy}L${x} ${y}h${upper ? -57 : 57}`, stroke(PAPER, 3.5, .92))}${path(`M${sx} ${sy}L${x} ${y}h${upper ? -57 : 57}`, stroke(INK, .85, .82))}<circle cx="${sx}" cy="${sy}" r="3" fill="${PAPER}" stroke="${INK}"/>${text(textX, y - 5, label, `text-anchor="${anchor}" stroke="${PAPER}" stroke-width="3.5" paint-order="stroke" font-size="12"`)}</g>`);
    }
    return marks.join('');
  }

  function plateMarks(state, azimuth, finish, exportMode, phase) {
    const angle = round(azimuth * 180 / Math.PI);
    const coord = n => String(n).padStart(2, '0');
    const bearing = `↗ ${String(Math.round(angle)).padStart(3, '0')}°`;
    const measure = `X ${coord(state.x)} / Y ${coord(state.y)}`;
    const datum = [[62, 76], [898, 76], [62, 608], [898, 608]].map(([x, y]) => cross(x, y, 7)).join('');
    const degreeDial = `<g transform="translate(827 153)"><circle r="25" fill="${PAPER}" fill-opacity=".76" stroke="${INK}" stroke-opacity=".35" stroke-width=".9"/>${path('M0 -30v10m0 40v10m-30-30h10m40 0h10', stroke(INK, 1, .63))}<g transform="rotate(${angle})">${path('M0 18V-17m-5 6 5-7 5 7', stroke(RED, 1.45))}</g><circle r="2" fill="${INK}"/></g>`;
    const label = exportMode || finish ? 'EDITION / 01' : 'PLATE / 01';
    const bottom = `${text(63, 662, label, 'font-size="18" letter-spacing="1.8"')}${text(64, 683, 'SIMPUI · LIVING CONTOURS', 'font-size="10" letter-spacing="1.35" opacity=".72"')}`;
    const scale = `<g transform="translate(726 652)"><path d="M0 9h150m-150-8v12m37-12v12m38-12v12m37-12v12m38-12v12" ${stroke(INK, 1)}/><path d="M0 8h37v-4H0zm75 0h37v-4H75z" fill="${INK}"/>${text(0, 30, '0', 'font-size="11"')}${text(150, 30, '1 KM', 'font-size="11" text-anchor="end"')}</g>`;
    const phaseLabel = ({ pull: measure, print: `Δ ${coord(state.offset)} / ${coord(state.density)}`, light: bearing, finish: measure })[phase] || measure;
    const colophon = finish || exportMode
      ? `<g transform="translate(480 660)">${path(cross(0, 0, 3) + 'M0 -10a10 10 0 1 1 0 20a10 10 0 1 1 0 -20', stroke(RED, 1.2, .9))}${text(0, 23, `Δ ${coord(state.offset)} / ${coord(state.density)} · ${Math.round(angle)}°`, 'font-size="10" text-anchor="middle" letter-spacing="1"')}</g>`
      : '';
    return `<g fill="${INK}" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" aria-hidden="true">${path(datum, stroke(RED, 1.05, .86))}${text(63, 49, 'FIG 01 / RELIEF STUDY', 'font-size="14" letter-spacing="1.4"')}${text(897, 49, phaseLabel, 'font-size="13" letter-spacing="1.3" text-anchor="end"')}${degreeDial}${bottom}${colophon}${scale}</g>`;
  }

  function grip(state) {
    const x = round(480 + (.03 + (state.x - 54) / 50 * .66) * 460);
    const y = round(358 + (-.10 + (state.y - 46) / 50 * .61) * 326);
    return `<g data-art-overlay="" transform="translate(${x} ${y})" stroke="${RED}" fill="${PAPER}"><circle r="11" fill-opacity=".77" stroke-width="1.4"/><circle r="3.1" fill="${RED}" stroke="none"/><path d="M0 -18v7m0 22v7m-18-18h7m22 0h7" fill="none" stroke-width="1.25"/></g>`;
  }

  const sheetInk = new WeakMap();
  let terrainKey, terrain, inkKey, inkLayers;
  function draw(svg, values, { phase = 'pull', exportMode = false } = {}) {
    const state = { ...DEFAULT, ...values };
    const nextTerrain = [state.x, state.y, state.depth, state.density].join(',');
    if (nextTerrain !== terrainKey) {
      terrain = buildTerrain(state);
      terrainKey = nextTerrain;
    }
    const { data, bands } = terrain;
    const azimuth = state.light / 100 * TAU;
    const nextInk = `${terrainKey}/${state.offset}/${state.light}`;
    if (nextInk !== inkKey) {
      const tones = bands.filter((_, i) => i % 4 === 0).map(({ lines }, i) => path(asPath(lines, true), `fill="${INK}" fill-rule="evenodd" fill-opacity="${i === 0 ? .045 : .019}"`)).join('');
      const indigo = bands.map(({ d, index }, i) => path(d, stroke(INK, i === 0 ? 1.75 : index ? 1.22 : .88, i === 0 ? .89 : index ? .86 : .69))).join('');
      const shift = state.offset / 100;
      const red = bands.filter(({ plate }, i) => plate || i === 0).map(({ d }, i) => path(d, stroke(RED, i ? 1.18 : 1.44, i ? .67 : .81))).join('');
      inkLayers = `<g data-art-terrain="" stroke-linecap="round" stroke-linejoin="round"><g data-art-tone="">${tones}</g><g data-art-relief="">${stipple(data, azimuth)}${relief(data, bands, azimuth)}</g><g data-art-plate="" transform="translate(${round(29 * shift)} ${round(-22 * shift)})" opacity="${round(.72 + .28 * shift)}">${red}</g><g data-art-indigo="">${indigo}</g></g>`;
      inkKey = nextInk;
    }
    const content = svg.querySelector('[data-art-content]');
    if (!content) return;
    const finish = phase === 'finish';
    const title = svg.querySelector('title');
    if (title) title.textContent = finish || exportMode ? '活体等高线 · 印本 01' : '活体等高线';
    if (sheetInk.get(svg) !== nextInk) {
      content.innerHTML = GRID + inkLayers + `<g fill="${INK}" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" aria-hidden="true">${mapMarks(data)}</g><g data-art-marks=""></g>`;
      sheetInk.set(svg, nextInk);
    }
    content.querySelector('[data-art-marks]').innerHTML = plateMarks(state, azimuth, finish, exportMode, phase) + (phase === 'pull' && !exportMode ? grip(state) : '');
  }

  window.simpuiDraw = draw;
  const svg = document.getElementById('work-svg');
  if (!svg) return;
  let frame = 0;
  let renderedPhase, queuedPhase;
  function render() {
    frame = 0;
    renderedPhase = queuedPhase || document.documentElement.dataset.phase || 'pull';
    draw(svg, window.simpuiWork?.get(), { phase: renderedPhase });
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  document.addEventListener('simpui:work', queue);
  document.addEventListener('simpui:phase', event => {
    if (queuedPhase === event.detail?.phase) return;
    queuedPhase = event.detail?.phase;
    if (renderedPhase !== queuedPhase) queue();
  });
  render();
})();
