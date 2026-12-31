import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createContext, Script } from 'node:vm';

const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--site-dir' || !args[1])) {
  console.error('Usage: node scripts/validate.mjs [--site-dir <directory>]');
  process.exit(1);
}
const root = args.length ? pathToFileURL(`${resolve(args[1])}${sep}`) : new URL('../', import.meta.url);
const directory = fileURLToPath(root);
const coreMinimum = 49;
const componentMinimum = 8;
const viewMinimum = 9;
const packMinimum = 8;
const styleMinimum = 31;
const foundationMinimum = 4;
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
  'library.html',
  'styles.css',
  'app.js',
  'catalog.js',
  'manifest.webmanifest',
  'favicon.svg',
  'assets/brand-mark.svg',
];
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const color = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|[a-z]+|(?:rgba?|hsla?|hwb|(?:ok)?(?:lab|lch)|color(?:-mix)?|light-dark|var|env|device-cmyk|contrast-color)\(.+\))$/is;
const htmlTags = /<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>|<(a|link|img|audio|video|source|use|image|track|iframe|object|embed)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const cssAssets = /\burl\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]*))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/gi;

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
const embedded = (value) => /^(?:#|data:)/i.test(value.trim());
const cssReferences = (source) => Array.from(stripCssComments(source).matchAll(cssAssets), ([, a, b, c, d, e]) => a ?? b ?? c ?? d ?? e);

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

function asset(owner, value, documentLink = false) {
  const ref = value.trim();
  if (embedded(ref)) return null;
  if (!ref || /^(?:\/|[a-z][a-z\d+.-]*:)|\\/i.test(ref)) {
    report(owner, `expected a relative asset URL, got ${JSON.stringify(value)}`);
    return null;
  }
  try {
    const url = new URL(ref, pathToFileURL(pathFor(owner)));
    if (!url.href.startsWith(root.href)) throw new Error('escapes the site root');
    if (documentLink && url.pathname.endsWith('/')) url.pathname += 'index.html';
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

function isClassicScript(data) {
  return ['', 'text/javascript', 'application/javascript'].includes((data.type ?? '').trim().toLowerCase());
}

function scanPage(page, companion) {
  const source = read(page);
  const links = new Set();
  const cssFiles = new Set();
  const loads = new Map();
  const anchorTargets = new Set();
  const experience = page === 'index.html';
  function pageAsset(owner, value) {
    const file = asset(owner, value);
    if (!file) return null;
    if (experience && !/^(?:experience\/|assets\/|favicon\.svg$|manifest\.webmanifest$)/.test(file)) {
      report(owner, `home page asset must be in experience/ or a shared public asset: ${file}`);
    } else if (!experience && file.startsWith('experience/')) {
      report(owner, `library must not load experience assets: ${file}`);
    }
    if (/\.css$/i.test(file)) cssFiles.add(file);
    return file;
  }
  if (source !== null) {
    const html = source.replace(/<!--[\s\S]*?-->/g, '');
    for (const match of html.matchAll(htmlTags)) {
      const [, script, code, name, attrs] = match;
      const data = attributes(script ?? attrs);
      if (script !== undefined) {
        const classic = isClassicScript(data);
        if (data.src === undefined) {
          const label = `${page} inline script at line ${html.slice(0, match.index).split('\n').length}`;
          if (classic) compile(label, code);
          else if (data.type?.trim().toLowerCase() === 'module') {
            const result = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: code, encoding: 'utf8' });
            if (result.error || result.status !== 0) report(label, result.error?.message ?? result.stderr.trim());
          }
        } else {
          const file = pageAsset(page, data.src);
          if (!file) continue;
          if (loads.has(file)) report(page, `loads ${file} more than once`);
          loads.set(file, { position: match.index, deferred: 'defer' in data, ordered: classic && !('async' in data) && !('nomodule' in data) });
          if (classic) compile(file);
        }
      } else if (name.toLowerCase() === 'a') {
        const href = data.href?.trim();
        if (href && !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) {
          const target = asset(page, href, true);
          if (target) anchorTargets.add(target);
        }
      } else if (name.toLowerCase() === 'link') {
        const rel = (data.rel ?? '').toLowerCase().split(/\s+/);
        if (rel.some((role) => /^(?:stylesheet|manifest|preload|modulepreload|.*-icon|icon)$/.test(role))) {
          const file = pageAsset(page, data.href ?? '');
          if (file && rel.includes('stylesheet')) {
            links.add(file);
            cssFiles.add(file);
          }
        }
      } else {
        for (const key of ['src', 'poster', 'href', 'xlink:href', ...(name.toLowerCase() === 'object' ? ['data'] : [])]) {
          if (data[key] !== undefined) pageAsset(page, data[key]);
        }
      }
    }
    if (!anchorTargets.has(companion)) report(page, `missing a link to ${companion}`);
  }
  for (const file of cssFiles) {
    for (const ref of cssReferences(read(file) ?? '')) pageAsset(file, ref);
  }
  return { loads, links, found: source !== null };
}

function checkLibrary() {
  const page = 'library.html';
  const { loads, links, found } = scanPage(page, 'index.html');
  const bases = ['components', 'workbench', views, foundations, ...Object.values(packs)];
  const requiredScripts = ['catalog.js', 'style-lab.js', 'app.js', ...bases.map((base) => `${base}.js`)];
  const requiredStyles = ['styles.css', 'style-lab.css', ...bases.map((base) => `${base}.css`)];
  for (const file of requiredScripts) {
    compile(file);
    if (!found) continue;
    if (!loads.has(file)) report(page, `does not load ${file}`);
    else if (!loads.get(file).ordered) report(page, `${file} must be a classic script without async or nomodule`);
  }
  for (const file of requiredStyles) {
    requireFile(file);
    if (found && !links.has(file)) report(page, `does not link stylesheet ${file}`);
  }
  function before(dependency, consumer) {
    const first = loads.get(dependency);
    const second = loads.get(consumer);
    if (first && second && (first.position >= second.position || (first.deferred && !second.deferred))) {
      report(page, `${dependency} must run before ${consumer}; check order and defer`);
    }
  }
  for (const base of [...Object.values(packs), foundations]) before(`${base}.js`, 'style-lab.js');
  before('style-lab.js', 'workbench.js');
  for (const file of ['catalog.js', 'components.js', `${views}.js`, 'style-lab.js', 'workbench.js']) before(file, 'app.js');

}

function checkManifest() {
  const manifest = read('manifest.webmanifest');
  if (manifest !== null) {
    try {
      const data = JSON.parse(manifest);
      if (!object(data)) report('manifest.webmanifest', 'expected a JSON object');
      else {
        if (data.start_url !== './' || data.scope !== './') report('manifest.webmanifest', 'start_url and scope must be ./');
        if (!Array.isArray(data.icons)) report('manifest.webmanifest', 'icons must be an array');
        else for (const icon of data.icons) asset('manifest.webmanifest', object(icon) && text(icon.src) ? icon.src : '');
      }
    } catch (error) { report('manifest.webmanifest', error.message); }
  }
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
    if (object(row)) check(row, at, index);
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

function checkComponentSource(index, at) {
  const file = `${at}.source`;
  let html;
  try {
    const exporter = new Script(`window.SIMPUI_COMPONENT_CATALOG[${index}].source()`, { filename: file });
    html = exporter.runInContext(context, { timeout: 1000 });
  } catch (error) {
    jsError(file, error);
    return;
  }
  if (!text(html) || !/^\s*<!doctype\s+html\s*>/i.test(html) || !/<html\b/i.test(html) || !/<body\b/i.test(html)) {
    report(file, 'expected a standalone HTML document');
    return;
  }

  const source = html.replace(/<!--[\s\S]*?-->/g, '');
  const standalone = (ref) => {
    if (!embedded(ref)) report(file, `standalone example references an external asset: ${JSON.stringify(ref)}`);
  };
  let inline = 0;
  for (const [, script, code, , attrs] of source.matchAll(htmlTags)) {
    const data = attributes(script ?? attrs);
    for (const key of ['src', 'poster', 'href', 'xlink:href']) {
      if (data[key] !== undefined) standalone(data[key]);
    }
    if (script !== undefined && data.src === undefined && isClassicScript(data) && text(code)) {
      compile(`${file} inline script ${++inline}`, code);
    }
  }
  for (const [, css] of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) {
    for (const ref of cssReferences(css)) standalone(ref);
  }
  if (!inline) report(file, 'standalone example must include inline JavaScript');
}

function checkCatalog(file, global, kind = 'core') {
  if (!evaluate(file)) return 0;
  const seen = new Set();
  const minimum = { view: viewMinimum, component: componentMinimum, core: coreMinimum }[kind];
  const count = records(context[global], `${file} (${global})`, minimum, (row, at, index) => {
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
        else checkComponentSource(index, at);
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
  if (styleIds.size < styleMinimum) report('SIMPUI_STYLE_PACKS', `expected at least ${styleMinimum} style systems, found ${styleIds.size}`);
  return { count: styleIds.size, ready, styleIds };
}

function loadFoundations() {
  const file = `${foundations}.js`;
  if (!evaluate(file)) return { count: 0, ready: false };
  const start = issues.size;
  const keys = new Map([...Object.keys(variants), 'tokens'].map((key) => [key, 'reserved atlas family']));
  const count = records(context.SIMPUI_FOUNDATION_SAMPLES, `${file} (SIMPUI_FOUNDATION_SAMPLES)`, foundationMinimum, (row, at) => {
    uniqueId(row.key, `${at}.key`, keys);
    fields(row, 'name nameZh descriptionZh techniqueZh', at);
    searchFields(row, at, true);
    if (typeof row.mount !== 'function') report(`${at}.mount`, 'expected a mount function');
  });
  return { count, ready: issues.size === start };
}

function checkLab(styleIds) {
  const file = 'style-lab.js';
  if (!evaluate(file)) return 0;
  const lab = context.SIMPUI_STYLE_LAB;
  if (!object(lab)) { report(file, 'expected window.SIMPUI_STYLE_LAB'); return 0; }
  const keys = [...Object.keys(variants), 'tokens', ...Array.from(context.SIMPUI_FOUNDATION_SAMPLES, ({ key }) => key)];
  const missing = new Map(Array.from(context.SIMPUI_STYLE_PACKS, ({ id, patterns }) => [
    id, new Map(keys.map((key) => [key, Object.hasOwn(variants, key) ? patterns[key].variant : key])),
  ]));
  for (const key of ['mountPreview', 'mountComparison', 'exportTokens']) {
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
  const count = records(lab.entries, `${file}.entries`, styleIds.size * keys.length, (row, at) => {
    uniqueId(row.id, `${at}.id`, entryIds);
    fields(row, 'name nameZh category categoryZh description descriptionZh technique techniqueZh', at);
    searchFields(row, at, true);
    const style = missing.get(row.styleId);
    const variant = style?.get(row.patternKey);
    if (!style) report(`${at}.styleId`, 'unknown style');
    else if (!variant || row.id !== `${row.styleId}-${row.patternKey}`) report(at, 'expected an ID matching a registered style and sample family');
    else {
      if (row.demo?.type !== 'style-lab' || row.demo.variant !== variant) report(`${at}.demo`, `expected style-lab with variant ${variant}`);
      style.delete(row.patternKey);
    }
    if (typeof row.mount !== 'function') report(`${at}.mount`, 'expected a mount function');
  });
  for (const [id, samples] of missing) if (samples.size) report(`${file}.entries (${id})`, `missing samples: ${[...samples.keys()].join(', ')}`);
  return count;
}

for (const file of requiredStaticFiles) requireFile(file);
scanPage('index.html', 'library.html');
checkLibrary();
checkManifest();
checkJavaScriptSyntax();
const coreCount = checkCatalog('catalog.js', 'SIMPUI_CATALOG');
const componentCount = checkCatalog('components.js', 'SIMPUI_COMPONENT_CATALOG', 'component');
const viewCount = checkCatalog(`${views}.js`, 'SIMPUI_VIEW_CATALOG', 'view');
const { count: styleCount, ready, styleIds } = loadPacks();
const foundation = loadFoundations();
const styleSampleCount = ready && foundation.ready ? checkLab(styleIds) : 0;
if (evaluate('workbench.js') && typeof context.SIMPUI_WORKBENCH?.mount !== 'function') {
  report('workbench.js', 'expected window.SIMPUI_WORKBENCH.mount');
}

if (issues.size) {
  console.error(`SimpUI validation failed (${issues.size}):\n${[...issues].map((issue) => `- ${issue}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`SimpUI validation passed: experience and library; ${styleSampleCount} styled samples across ${styleCount} style systems, ${foundation.count} foundation probes.`);
  console.log(`Secondary components and interactions — ${coreCount} generic patterns, ${componentCount} component source exporters, ${viewCount} app views.`);
}
