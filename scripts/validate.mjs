import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createContext, Script } from 'node:vm';

const root = new URL('../', import.meta.url);
const directory = fileURLToPath(root);
const coreMinimum = 49;
const componentMinimum = 8;
const viewMinimum = 8;
const packMinimum = 8;
const packs = { platform: 'styles/platform', system: 'styles/systems', visual: 'styles/visual' };
const views = 'views';
const foundations = 'styles/foundations';
const categories = ['navigation', 'surfaces', 'feedback', 'controls', 'data', 'motion', 'visual'];
const variants = {
  navigation: ['segmented', 'underline', 'rail', 'pill', 'tabbar'],
  controls: ['switch', 'checkbox', 'button', 'slider'],
  surface: ['list', 'cards', 'grid', 'panel'],
  feedback: ['sheet', 'snackbar', 'alert', 'banner', 'inline'],
  motion: ['spring', 'slide', 'fade', 'lift', 'snap', 'scale'],
};
const colorTokens = ['canvas', 'surface', 'ink', 'muted', 'accent', 'on-accent', 'tint', 'on-tint', 'line'];
const tokens = [...colorTokens, 'radius', 'control', 'shadow', 'font', 'weight', 'gap', 'duration', 'ease'];
const requiredStaticFiles = [
  'index.html',
  'styles.css',
  'app.js',
  'catalog.js',
  'manifest.webmanifest',
  'favicon.svg',
  'assets/brand-mark.svg',
  '.github/workflows/pages.yml',
];
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const color = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]+|(?:rgba?|hsla?|hwb|(?:ok)?(?:lab|lch)|color(?:-mix)?|light-dark|var|env|device-cmyk|contrast-color)\(.+\))$/is;

const issues = new Set();
const files = new Map();
const scripts = new Map();
const context = createContext(Object.create(null), {
  codeGeneration: { strings: false, wasm: false },
  microtaskMode: 'afterEvaluate',
});
context.window = context;

const pathFor = (file) => join(directory, file);
const report = (at, message) => issues.add(`${at}: ${message}`);
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const stripCssComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

function requireFile(file, owner = file) {
  if (files.has(file)) return files.get(file);
  let valid = false;
  try {
    const stat = statSync(pathFor(file));
    if (!stat.isFile() || !stat.size) throw new Error('expected a nonempty file');
    valid = true;
  } catch (error) {
    report(owner === file ? file : `${owner} → ${file}`, error.code === 'ENOENT' ? 'missing file' : error.message);
  }
  files.set(file, valid);
  return valid;
}

function read(file) {
  if (!requireFile(file)) return null;
  try {
    return readFileSync(pathFor(file), 'utf8');
  } catch (error) {
    report(file, error.message);
    return null;
  }
}

function jsError(file, error) {
  const location = error?.stack?.split('\n').find((line) => line.includes(`${file}:`))
    ?.match(/:(\d+(?::\d+)?)\)?$/)?.[1];
  report(location ? `${file}:${location}` : file, error?.message ?? String(error));
}

function compile(file, source) {
  if (!scripts.has(file)) {
    let script = null;
    const code = source ?? read(file);
    if (code !== null) {
      try { script = new Script(code, { filename: file }); }
      catch (error) { jsError(file, error); }
    }
    scripts.set(file, script);
  }
  return scripts.get(file);
}

function evaluate(file) {
  const script = compile(file);
  if (!script) return false;
  try {
    script.runInContext(context, { timeout: 1000 });
    return true;
  } catch (error) {
    jsError(file, error);
    return false;
  }
}

function asset(owner, value) {
  const ref = value.trim();
  if (/^(?:#|data:)/i.test(ref)) return null;
  if (!ref || /^(?:\/|[a-z][a-z\d+.-]*:)|\\/i.test(ref)) {
    report(owner, `expected a relative asset URL, got ${JSON.stringify(value)}`);
    return null;
  }
  try {
    const url = new URL(ref, pathToFileURL(pathFor(owner)));
    if (!url.href.startsWith(root.href)) throw new Error('escapes the site root');
    const file = relative(directory, fileURLToPath(url)).split(sep).join('/');
    requireFile(file, owner);
    return file;
  } catch (error) {
    report(owner, `invalid asset URL ${JSON.stringify(value)} (${error.message})`);
    return null;
  }
}

function projectFiles(folder = directory) {
  const result = [];
  let entries;
  try { entries = readdirSync(folder, { withFileTypes: true }); }
  catch (error) { report(relative(directory, folder) || '.', error.message); return result; }
  for (const entry of entries) {
    if (['.git', 'node_modules', 'scratch', '.scratch'].includes(entry.name)) continue;
    const file = join(folder, entry.name);
    if (entry.isDirectory()) result.push(...projectFiles(file));
    else if (entry.isFile()) result.push(file);
  }
  return result;
}

function checkJavaScriptSyntax() {
  for (const file of projectFiles().filter((candidate) => /\.(?:c|m)?js$/i.test(candidate))) {
    const relativeFile = relative(directory, file).split(sep).join('/');
    if (scripts.has(relativeFile)) continue;
    const result = spawnSync(process.execPath, ['--check', file], {
      cwd: directory,
      encoding: 'utf8',
    });
    if (result.error) report(relativeFile, result.error.message);
    else if (result.status !== 0) {
      const detail = (result.stderr || result.stdout || 'syntax check failed').trim();
      report(relativeFile, detail);
    }
  }
}

function attributes(source) {
  return Object.fromEntries(Array.from(
    source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g),
    ([, key, a, b, c]) => [key.toLowerCase(), a ?? b ?? c ?? ''],
  ));
}

function checkPage() {
  for (const file of requiredStaticFiles) requireFile(file);
  const source = read('index.html');
  const links = new Set();
  const loads = new Map();
  if (source !== null) {
    const html = source.replace(/<!--[\s\S]*?-->/g, '');
    const tags = /<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>|<(link|img|audio|video|source|use)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
    for (const match of html.matchAll(tags)) {
      const [, script, code, name, attrs] = match;
      const data = attributes(script ?? attrs);
      if (script !== undefined) {
        const type = (data.type ?? '').trim().toLowerCase();
        const classic = !type || ['text/javascript', 'application/javascript'].includes(type);
        if (data.src === undefined) {
          if (classic) compile(`index.html inline script at line ${html.slice(0, match.index).split('\n').length}`, code);
        } else {
          const file = asset('index.html', data.src);
          if (!file) continue;
          if (loads.has(file)) report('index.html', `loads ${file} more than once`);
          loads.set(file, { position: match.index, deferred: 'defer' in data, ordered: classic && !('async' in data) });
          if (classic) compile(file);
        }
      } else if (name.toLowerCase() === 'link') {
        const rel = (data.rel ?? '').toLowerCase().split(/\s+/);
        if (rel.some((role) => /^(?:stylesheet|manifest|preload|modulepreload|.*-icon|icon)$/.test(role))) {
          const file = asset('index.html', data.href ?? '');
          if (file && rel.includes('stylesheet')) links.add(file);
        }
      } else {
        for (const key of ['src', 'poster', 'href', 'xlink:href']) {
          if (data[key] !== undefined) asset('index.html', data[key]);
        }
      }
    }
  }

  const supplement = (base) => loads.has(`${base}.js`) || links.has(`${base}.css`)
    || existsSync(pathFor(`${base}.js`)) || existsSync(pathFor(`${base}.css`));
  const hasViews = supplement(views);
  const hasFoundations = supplement(foundations);
  const bases = ['components', 'workbench', ...Object.values(packs), ...(hasViews ? [views] : []), ...(hasFoundations ? [foundations] : [])];
  const requiredScripts = ['catalog.js', 'style-lab.js', 'app.js', ...bases.map((base) => `${base}.js`)];
  const requiredStyles = ['styles.css', 'style-lab.css', ...bases.map((base) => `${base}.css`)];
  for (const file of requiredScripts) {
    compile(file);
    if (source === null) continue;
    if (!loads.has(file)) report('index.html', `does not load ${file}`);
    else if (!loads.get(file).ordered) report('index.html', `${file} must be a non-async classic script`);
  }
  for (const file of requiredStyles) {
    requireFile(file);
    if (source !== null && !links.has(file)) report('index.html', `does not link stylesheet ${file}`);
  }
  function before(dependency, consumer) {
    const first = loads.get(dependency);
    const second = loads.get(consumer);
    if (first && second && (first.position >= second.position || (first.deferred && !second.deferred))) {
      report('index.html', `${dependency} must run before ${consumer}; check order and defer`);
    }
  }
  for (const base of Object.values(packs)) before(`${base}.js`, 'style-lab.js');
  if (hasFoundations) before(`${foundations}.js`, 'style-lab.js');
  if (hasViews) before(`${views}.js`, 'app.js');
  before('catalog.js', 'app.js');
  before('components.js', 'app.js');
  before('workbench.js', 'app.js');
  before('style-lab.js', 'app.js');

  for (const file of new Set([...requiredStyles, ...links])) {
    const css = stripCssComments(read(file) ?? '');
    for (const [, a, b, c, d, e] of css.matchAll(/\burl\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]*))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/gi)) {
      asset(file, a ?? b ?? c ?? d ?? e);
    }
  }
  const manifest = read('manifest.webmanifest');
  if (manifest !== null) {
    try {
      const data = JSON.parse(manifest);
      if (!object(data)) report('manifest.webmanifest', 'expected a JSON object');
      else if (data.icons !== undefined) {
        if (!Array.isArray(data.icons)) report('manifest.webmanifest', 'icons must be an array');
        else for (const icon of data.icons) asset('manifest.webmanifest', object(icon) && text(icon.src) ? icon.src : '');
      }
    } catch (error) { report('manifest.webmanifest', error.message); }
  }
  return { hasViews, hasFoundations };
}

function fields(row, keys, at) {
  for (const key of keys.split(' ')) if (!text(row[key])) report(`${at}.${key}`, 'expected a nonempty string');
}

function searchFields(row, at, required = false) {
  for (const key of ['tags', 'aliases', 'synonyms']) {
    if (!(key in row) && !(required && key === 'tags')) continue;
    const value = row[key];
    if (!Array.isArray(value) || !value.length || !Array.from(value).every(text)) {
      report(`${at}.${key}`, 'expected a nonempty array of nonempty search terms');
    }
  }
}

function records(rows, file, minimum, check) {
  if (!Array.isArray(rows)) {
    report(file, 'expected an array');
    return 0;
  }
  if (rows.length < minimum) report(file, `expected at least ${minimum} entries, found ${rows.length}`);
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const at = `${file}[${index}]${text(row?.id ?? row?.key) ? ` (${row.id ?? row.key})` : ''}`;
    if (object(row)) check(row, at);
    else report(at, 'expected an object');
  }
  return rows.length;
}

function uniqueId(id, at, ids) {
  if (typeof id !== 'string' || !kebab.test(id)) report(at, 'expected a kebab-case ID');
  else if (ids.has(id)) report(at, `duplicate ID ${JSON.stringify(id)} (first at ${ids.get(id)})`);
  else ids.set(id, at);
}

const entryIds = new Map();

function checkCatalog(file, global, kind = 'core') {
  if (!evaluate(file)) return 0;
  const seen = new Set();
  const minimum = { view: viewMinimum, component: componentMinimum, core: coreMinimum }[kind];
  const count = records(context[global], `${file} (${global})`, minimum, (row, at) => {
    uniqueId(row.id, `${at}.id`, entryIds);
    fields(row, 'name nameZh category description descriptionZh technique techniqueZh difficulty', at);
    searchFields(row, at, true);
    if (!['beginner', 'intermediate', 'advanced'].includes(typeof row.difficulty === 'string' ? row.difficulty.toLowerCase() : '')) {
      report(`${at}.difficulty`, 'expected beginner, intermediate, or advanced');
    }
    if (!object(row.demo)) report(`${at}.demo`, 'expected a demo object');
    if (kind !== 'core') {
      if (typeof row.id === 'string' && !row.id.startsWith(`${kind}-`)) report(`${at}.id`, `expected the ${kind}- prefix`);
      if (kind === 'view' && (row.category !== 'Views' || row.categoryZh !== '应用视图')) report(at, 'expected categories Views / 应用视图');
      if (kind === 'component') {
        if (!categories.includes(row.category)) report(`${at}.category`, `unknown category ${JSON.stringify(row.category)}`);
        fields(row, 'interactionZh', at);
        if (typeof row.source !== 'function') report(`${at}.source`, 'expected a standalone source exporter');
      }
      if (row.demo?.type !== 'custom') report(`${at}.demo.type`, 'expected custom');
      if (typeof row.mount !== 'function') report(`${at}.mount`, 'expected a mount function');
    } else {
      if (categories.includes(row.category)) seen.add(row.category);
      else report(`${at}.category`, `unknown category ${JSON.stringify(row.category)}`);
      if (object(row.demo)) {
        fields(row.demo, 'type variant hint', `${at}.demo`);
        if (row.demo.type !== row.category) report(`${at}.demo.type`, 'must match the core category');
      }
      if ('interactionZh' in row) fields(row, 'interactionZh', at);
      if ('featured' in row && typeof row.featured !== 'boolean') report(`${at}.featured`, 'expected a boolean');
    }
  });
  if (kind === 'core' && Array.isArray(context[global])) {
    const missing = categories.filter((category) => !seen.has(category));
    if (missing.length) report(file, `missing categories: ${missing.join(', ')}`);
  }
  return count;
}

function checkStyle(style, at, group, styleIds) {
  uniqueId(style.id, `${at}.id`, styleIds);
  fields(style, 'name nameZh summaryZh', at);
  searchFields(style, at);
  if (style.group !== group) report(`${at}.group`, `expected ${group}`);
  if (!Array.isArray(style.traits) || !style.traits.length || !Array.from(style.traits).every(
    (trait) => Array.isArray(trait) && trait.length === 2 && Array.from(trait).every(text),
  )) report(`${at}.traits`, 'expected a nonempty list of [label, value] pairs');
  if (group !== 'visual' || 'source' in style) {
    if (!object(style.source) || !text(style.source.label)) report(`${at}.source.label`, 'expected a source label');
    if (!text(style.source?.url) || !/^https?:\/\//i.test(style.source.url) || !URL.canParse(style.source.url)) {
      report(`${at}.source.url`, 'expected an absolute HTTP(S) reference');
    }
  }
  if (!object(style.patterns)) return report(`${at}.patterns`, 'expected a pattern object');
  for (const [family, options] of Object.entries(variants)) {
    const pattern = style.patterns[family];
    const label = `${at}.patterns.${family}`;
    if (!object(pattern)) { report(label, 'missing pattern record'); continue; }
    fields(pattern, 'name nameZh techniqueZh', label);
    if ('descriptionZh' in pattern) fields(pattern, 'descriptionZh', label);
    if (!options.includes(pattern.variant)) report(`${label}.variant`, `expected one of ${options.join(', ')}`);
    searchFields(pattern, label);
  }
  for (const key of Object.keys(style.patterns)) if (!Object.hasOwn(variants, key)) report(`${at}.patterns`, `unexpected family ${key}`);
}

function checkTokens(file, ids) {
  const source = read(file);
  if (source === null) return;
  const scopes = new Map();
  const selector = /^\.style-lab\[\s*data-style\s*=\s*(?:"([\w-]+)"|'([\w-]+)'|([\w-]+))\s*\]$/;
  for (const [, selectors, body] of stripCssComments(source).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const part of selectors.trim().split(',')) {
      const match = part.trim().match(selector);
      if (!match) continue;
      const id = match[1] ?? match[2] ?? match[3];
      const values = scopes.get(id) ?? new Map();
      for (const [, key, value] of body.matchAll(/(?:^|;)\s*--sl-([a-z-]+)\s*:\s*([^;]*)/g)) {
        values.set(key, value.replace(/\s*!important\s*$/i, '').trim());
      }
      scopes.set(id, values);
    }
  }
  for (const id of ids) {
    const at = `${file} .style-lab[data-style="${id}"]`;
    const values = scopes.get(id);
    if (!values) { report(at, 'missing scoped token rule'); continue; }
    const missing = tokens.filter((token) => !values.get(token));
    if (missing.length) report(at, `missing tokens: ${missing.map((token) => `--sl-${token}`).join(', ')}`);
    for (const token of colorTokens) {
      if (values.get(token) && !color.test(values.get(token))) report(at, `malformed color token --sl-${token}`);
    }
  }
}

function loadPacks() {
  const styleIds = new Map();
  let ready = true;
  for (const [group, base] of Object.entries(packs)) {
    const file = `${base}.js`;
    const previous = context.SIMPUI_STYLE_PACKS;
    const snapshot = Array.isArray(previous) ? Array.from(previous) : [];
    const start = issues.size;
    if (!evaluate(file)) { ready = false; continue; }
    const current = context.SIMPUI_STYLE_PACKS;
    if (!Array.isArray(current) || (previous !== undefined && current !== previous)
      || snapshot.some((row, index) => current[index] !== row)) {
      report(file, 'must append to window.SIMPUI_STYLE_PACKS without replacing earlier styles');
      ready = false;
      continue;
    }
    const added = current.slice(snapshot.length);
    records(added, file, packMinimum, (row, at) => checkStyle(row, at, group, styleIds));
    ready = ready && issues.size === start;
    checkTokens(`${base}.css`, added.filter((row) => typeof row?.id === 'string' && kebab.test(row.id)).map((row) => row.id));
  }
  return { count: styleIds.size, ready, styleIds };
}

function loadFoundations() {
  const file = `${foundations}.js`;
  if (!evaluate(file)) return { count: 0, ready: false };
  const start = issues.size;
  const keys = new Map([...Object.keys(variants), 'tokens'].map((key) => [key, 'reserved atlas family']));
  const count = records(context.SIMPUI_FOUNDATION_SAMPLES, `${file} (SIMPUI_FOUNDATION_SAMPLES)`, 1, (row, at) => {
    uniqueId(row.key, `${at}.key`, keys);
    fields(row, 'name nameZh descriptionZh techniqueZh', at);
    searchFields(row, at, true);
    if (typeof row.mount !== 'function') report(`${at}.mount`, 'expected a mount function');
  });
  return { count, ready: issues.size === start };
}

function checkLab(styleIds, foundationCount) {
  const file = 'style-lab.js';
  if (!evaluate(file)) return 0;
  const lab = context.SIMPUI_STYLE_LAB;
  if (!object(lab)) { report(file, 'expected window.SIMPUI_STYLE_LAB'); return 0; }
  const perStyle = Object.keys(variants).length + 1 + foundationCount;
  const counts = new Map([...styleIds.keys()].map((id) => [id, 0]));
  for (const key of ['mountPreview', 'mountComparison']) {
    if (typeof lab[key] !== 'function') report(`${file}.${key}`, 'expected a function');
  }
  const groupIds = new Set(Object.keys(packs));
  records(lab.groups, `${file}.groups`, groupIds.size, (row, at) => {
    if (!groupIds.delete(row.id)) report(`${at}.id`, 'unexpected or duplicate group');
    fields(row, 'name nameZh descriptionZh', at);
  });
  if (!Array.isArray(lab.styles) || lab.styles.length !== styleIds.size
    || new Set(Array.from(lab.styles, (row) => row?.id)).size !== styleIds.size
    || Array.from(lab.styles).some((row) => !styleIds.has(row?.id))) report(`${file}.styles`, 'must expose all registered styles');
  const count = records(lab.entries, `${file}.entries`, styleIds.size * perStyle, (row, at) => {
    uniqueId(row.id, `${at}.id`, entryIds);
    fields(row, 'name nameZh category categoryZh description descriptionZh technique techniqueZh', at);
    searchFields(row, at, true);
    if (!counts.has(row.styleId)) report(`${at}.styleId`, 'unknown style');
    else counts.set(row.styleId, counts.get(row.styleId) + 1);
    if (row.demo?.type !== 'style-lab' || !text(row.demo.variant)) report(`${at}.demo`, 'expected style-lab with a variant');
    if (typeof row.mount !== 'function') report(`${at}.mount`, 'expected a mount function');
  });
  for (const [id, total] of counts) if (total !== perStyle) report(file, `${id}: expected ${perStyle} samples, found ${total}`);
  return count;
}

const { hasViews, hasFoundations } = checkPage();
checkJavaScriptSyntax();
const coreCount = checkCatalog('catalog.js', 'SIMPUI_CATALOG');
const componentCount = checkCatalog('components.js', 'SIMPUI_COMPONENT_CATALOG', 'component');
const viewCount = hasViews ? checkCatalog(`${views}.js`, 'SIMPUI_VIEW_CATALOG', 'view') : 0;
if (evaluate('workbench.js') && typeof context.SIMPUI_WORKBENCH?.mount !== 'function') {
  report('workbench.js', 'expected window.SIMPUI_WORKBENCH.mount');
}
const { count: styleCount, ready, styleIds } = loadPacks();
const foundation = hasFoundations ? loadFoundations() : { count: 0, ready: true };
const atlasCount = ready && foundation.ready ? checkLab(styleIds, foundation.count) : 0;

if (issues.size) {
  console.error(`SimpUI validation failed (${issues.size}):\n${[...issues].map((issue) => `- ${issue}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`SimpUI validation passed: ${coreCount + componentCount + viewCount} library entries (${coreCount} techniques, ${componentCount} reusable components, ${viewCount} app views), ${styleCount} styles, ${atlasCount} style samples, ${foundation.count} foundations.`);
}
