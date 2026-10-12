import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
let verified = 0;
for (const folder of ['fonts', 'icons']) {
  const directory = new URL(`assets/${folder}/`, root);
  const manifest = JSON.parse(await readFile(new URL('source.json', directory), 'utf8'));
  assert.match(manifest.revision, /^[a-f0-9]{40}$/, `${folder}: source must be a full commit`);
  assert.ok(manifest.files.length > 0, `${folder}: source ledger cannot be empty`);
  for (const item of manifest.files) {
    assert.ok(!/[\\/]/.test(item.filename), 'Asset paths must be filenames in their own directory');
    assert.ok(item.url.includes(manifest.revision), `${item.filename}: URL must contain the fixed commit`);
    const data = await readFile(new URL(item.filename, directory));
    assert.equal(data.length, item.bytes, `${item.filename}: size changed`);
    assert.equal(createHash('sha256').update(data).digest('hex'), item.sha256, `${item.filename}: hash changed`);
    if (item.filename.endsWith('.woff2')) assert.equal(data.subarray(0, 4).toString(), 'wOF2');
    if (item.filename.endsWith('.svg')) {
      const svg = data.toString('utf8');
      assert.match(svg, /viewBox="0 0 24 24"/);
      assert.match(svg, /stroke="currentColor"/);
      assert.doesNotMatch(svg, /<(?:script|foreignObject|image)\b|\bon\w+\s*=|(?:href|xlink:href)\s*=/i);
    }
    verified++;
  }
}

const agentDirectory = new URL('assets/agents/', root);
const agents = JSON.parse(await readFile(new URL('source.json', agentDirectory), 'utf8'));
assert.equal(agents.files.length, 2);
for (const item of agents.files) {
  assert.match(item.filename, /^(?:claude\.svg|codex\.png)$/);
  assert.match(item.url, /^https:\/\/(?:www\.anthropic\.com|openai\.com)\//);
  const data = await readFile(new URL(item.filename, agentDirectory));
  assert.equal(data.length, item.bytes, `${item.filename}: size changed`);
  assert.equal(createHash('sha256').update(data).digest('hex'), item.sha256, `${item.filename}: hash changed`);
  if (item.filename.endsWith('.svg')) {
    assert.match(data.toString('utf8'), /<svg\b/);
    assert.doesNotMatch(data.toString('utf8'), /<(?:script|foreignObject|image)\b|\bon\w+\s*=|(?:href|xlink:href)\s*=/i);
  } else assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  verified++;
}

const css = await readFile(new URL('styles/tokens.css', root), 'utf8');
const shellCss = await readFile(new URL('styles/app.css', root), 'utf8');

function checkGrayscaleTokens(css) {
  const vendorTokens = new Set(['--okt-color-brand-claude', '--okt-color-brand-openai']);
  // Exempt declarations by their exact names, never a matching color elsewhere.
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const grayscale = clean.replace(/(--[\w-]+)\s*:\s*([^;{}]+);/g,
    (declaration, name) => vendorTokens.has(name) ? '' : declaration);
  for (const match of grayscale.matchAll(/#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b/gi)) {
    const hex = match[0].slice(1).toLowerCase();
    const channels = hex.length <= 4 ? hex.slice(0, 3).split('')
      : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
    assert.equal(channels[0], channels[1], `Non-gray color ${match[0]} outside vendor declarations`);
    assert.equal(channels[1], channels[2], `Non-gray color ${match[0]} outside vendor declarations`);
  }
}

// D-008: fixed thresholds; inherited failures are pinned, never silently waived.
// Token stacks over the canvas are checked here, not a full runtime WCAG audit.
const KNOWN_REFERENCE_FINDINGS = Object.freeze({
  'text-muted / surface / sheen 0%': 4.300755524905652,
  'text-muted / surface-elevated / sheen 0%': 3.9070344127372603,
  'text-muted / surface-hover / sheen 0%': 3.598569171197879,
  'input border / inside / sheen 0%': 2.7141907175528552,
  'input border / outside / sheen 0%': 2.3154091664068015,
  'input border / inside / sheen 38%': 2.665342055524205,
  'input border / outside / sheen 38%': 2.4924947570929676,
  'input border / inside / sheen 100%': 2.632570568788639,
  'input border / outside / sheen 100%': 2.5128995552845,
});

function defaultRoot(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const block = /:root\s*\{([^{}]*)\}/.exec(clean);
  assert.ok(block, 'Missing flat default :root block');
  const declarations = new Map();
  for (const match of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    assert.ok(!declarations.has(match[1]), `Duplicate default token ${match[1]}`);
    declarations.set(match[1], match[2].trim());
  }
  return declarations;
}

function color(value) {
  const hex = /^#([\da-f]{6})$/i.exec(value);
  if (hex) return { rgb: [0, 2, 4].map(i => parseInt(hex[1].slice(i, i + 2), 16)), alpha: 1 };
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?)\s*)?\)$/i.exec(value);
  assert.ok(rgb, `Unsupported color ${value}`);
  const channels = rgb.slice(1, 4).map(Number);
  const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]) / (rgb[5] ? 100 : 1);
  assert.ok(channels.every(c => Number.isFinite(c) && c >= 0 && c <= 255), 'Invalid RGB channel');
  assert.ok(Number.isFinite(alpha) && alpha >= 0 && alpha <= 1, 'Invalid alpha');
  return { rgb: channels, alpha };
}

function gradient(value) {
  const match = /^linear-gradient\(\s*[\d.]+deg\s*,([\s\S]+)\)$/.exec(value);
  assert.ok(match, `Unsupported gradient ${value}`);
  let depth = 0, start = 0;
  const parts = [];
  for (let i = 0; i < match[1].length; i++) {
    const c = match[1][i];
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) { parts.push(match[1].slice(start, i)); start = i + 1; }
  }
  parts.push(match[1].slice(start));
  const stops = parts.map(part => {
    const stop = /^(.*?)\s+([\d.]+)%\s*$/.exec(part.trim());
    assert.ok(stop, `Missing gradient stop percentage ${part}`);
    return { ...color(stop[1].trim()), at: Number(stop[2]) };
  });
  assert.equal(stops[0].at, 0, 'Gradient must start at 0%');
  assert.equal(stops.at(-1).at, 100, 'Gradient must end at 100%');
  assert.ok(stops.every((s, i) => i === 0 || s.at > stops[i - 1].at), 'Gradient stops must increase');
  return stops;
}

function over(foreground, background) {
  return foreground.rgb.map((c, i) => c * foreground.alpha + background[i] * (1 - foreground.alpha));
}

function luminance(rgb) {
  const linear = rgb.map(c => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function calculateGlassContrasts(tokensCss, shellCss) {
  const tokens = defaultRoot(tokensCss), shell = defaultRoot(shellCss);
  const token = name => {
    assert.ok(tokens.has(name), `Missing token ${name}`);
    return tokens.get(name);
  };
  const canvas = color(token('--okt-color-canvas'));
  assert.equal(canvas.alpha, 1, 'Canvas must be opaque');
  const tint = color(token('--okt-glass-tint'));
  const texts = ['text', 'text-secondary', 'text-muted'].map(name => {
    const value = color(token(`--okt-color-${name}`));
    assert.equal(value.alpha, 1, `Text token ${name} must be opaque`);
    return [name, value];
  });
  const well = color(token('--okt-color-well'));
  const border = color(token('--okt-color-border-control'));
  const focus = color(token('--okt-color-focus'));
  assert.ok(shell.has('--okt-shell-edge-focus'), 'Missing shell focus token');
  const focusEdge = color(shell.get('--okt-shell-edge-focus'));
  const rows = [];
  const add = (id, foreground, background, minimum) => rows.push({
    id, minimum, foreground, background, ratio: contrast(foreground, background),
  });
  // Check every segment endpoint, including the 38% middle stop, rather than
  // assuming a future gradient will keep decreasing in brightness.
  for (const sheen of gradient(token('--okt-glass-gradient'))) {
    const glass = over(sheen, over(tint, canvas.rgb));
    const suffix = `sheen ${sheen.at}%`;
    for (const [name, text] of texts) add(`${name} / glass / ${suffix}`, text.rgb, glass, 4.5);
    for (const surface of ['surface', 'surface-elevated', 'surface-hover', 'surface-active']) {
      const background = over(color(token(`--okt-color-${surface}`)), glass);
      for (const [name, text] of texts) {
        // Enabled active buttons use primary/secondary text; muted text on an
        // exempt disabled control is not an active-text AA failure.
        if (surface === 'surface-active' && name === 'text-muted') continue;
        add(`${name} / ${surface} / ${suffix}`, text.rgb, background, 4.5);
      }
    }
    const inside = over(well, glass), rim = over(border, inside);
    add(`input border / inside / ${suffix}`, rim, inside, 3);
    add(`input border / outside / ${suffix}`, rim, glass, 3);
    add(`input focus / inside / ${suffix}`, over(focus, inside), inside, 3);
    add(`input focus / outside / ${suffix}`, over(focus, inside), glass, 3);
    add(`composer focus edge / glass / ${suffix}`, over(focusEdge, glass), glass, 3);
  }
  for (const name of ['--okt-button-primary-bg', '--okt-button-primary-bg-hover']) {
    const text = color(token('--okt-button-primary-text'));
    assert.equal(text.alpha, 1, 'Primary button text must be opaque');
    for (const stop of gradient(token(name))) {
      assert.equal(stop.alpha, 1, 'Primary button gradient must be opaque');
      add(`primary button text / ${name} / ${stop.at}%`, text.rgb, stop.rgb, 4.5);
    }
  }
  return rows;
}

function checkGlassContrast(tokensCss, shellCss) {
  const rows = calculateGlassContrasts(tokensCss, shellCss);
  const seenKnown = new Set();
  for (const row of rows) {
    if (Object.hasOwn(KNOWN_REFERENCE_FINDINGS, row.id)) {
      const expected = KNOWN_REFERENCE_FINDINGS[row.id];
      assert.equal(row.ratio, expected, `Known reference finding changed: ${row.id}`);
      assert.ok(row.ratio < row.minimum, `Known finding now passes: ${row.id}`);
      seenKnown.add(row.id);
      console.log(`${row.id}: ${row.ratio.toPrecision(17)}:1 < ${row.minimum}:1 — known reference finding (D-006, not fixed)`);
    } else {
      assert.ok(row.ratio >= row.minimum,
        `Unexpected contrast failure: ${row.id}: ${row.ratio.toPrecision(17)} < ${row.minimum}:1`);
      console.log(`${row.id}: ${row.ratio.toPrecision(17)}:1 >= ${row.minimum}:1 — PASS`);
    }
  }
  assert.deepEqual([...seenKnown].sort(), Object.keys(KNOWN_REFERENCE_FINDINGS).sort(),
    'A pinned reference finding disappeared from the checked matrix');
  return rows;
}

checkGrayscaleTokens(css);
const contrasts = checkGlassContrast(css, shellCss);
console.log(`Verified ${verified} frozen asset files, grayscale tokens and ${contrasts.length} glass contrast pairs; ${Object.keys(KNOWN_REFERENCE_FINDINGS).length} pinned reference findings remain visible.`);
