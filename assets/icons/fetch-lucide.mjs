import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const repository = 'https://github.com/lucide-icons/lucide';
const revision = '3bcf71f7cf4b6c7eeb1ec086425cc2028b990432';
const base = `https://raw.githubusercontent.com/lucide-icons/lucide/${revision}/`;
const directory = new URL('./', import.meta.url);
const names = ['layout-dashboard', 'list-checks', 'messages-square', 'folder',
  'settings', 'search', 'arrow-up', 'plus', 'terminal', 'star', 'chevron-down',
  'x', 'minus', 'square', 'check', 'ellipsis', 'folder-open', 'asterisk', 'sparkle', 'arrow-right'];

function validateSvg(text, filename) {
  const root = text.match(/<svg\b([^>]*)>/);
  if (!root || !/<\/svg>\s*$/.test(text)) throw new Error(`Invalid SVG: ${filename}`);
  const attrs = Object.fromEntries([...root[1].matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)].map(m => [m[1], m[3]]));
  const required = { xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24',
    viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  for (const [key, value] of Object.entries(required)) {
    if (attrs[key] !== value) throw new Error(`${filename}: unexpected ${key}`);
  }
  const allowed = new Set(['svg', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse', 'g']);
  for (const match of text.matchAll(/<\/?([A-Za-z][\w:-]*)\b/g)) {
    if (!allowed.has(match[1])) throw new Error(`${filename}: unexpected ${match[1]}`);
  }
  if (/\bon[\w-]+\s*=|\b(?:href|xlink:href)\s*=|<!DOCTYPE|<!ENTITY/i.test(text)) {
    throw new Error(`${filename}: active or external SVG content`);
  }
}

async function checkExisting(filename, data) {
  try {
    if (!(await readFile(new URL(filename, directory))).equals(data)) {
      throw new Error(`Refusing to overwrite changed asset: ${filename}`);
    }
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
}

const downloads = [];
for (const name of [null, ...names]) {
  const filename = name ? `${name}.svg` : 'LICENSE';
  const url = `${base}${name ? `icons/${name}.svg` : 'LICENSE'}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${filename}: HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (!data.length || data.length > 100_000) throw new Error(`${filename}: unexpected size`);
  if (name) validateSvg(data.toString('utf8'), filename);
  else if (!data.toString().startsWith('ISC License') || !data.toString().includes('Cole Bemis')) {
    throw new Error('Missing Lucide ISC/Feather MIT license notices');
  }
  downloads.push({ data, entry: { filename, url, bytes: data.length,
    sha256: createHash('sha256').update(data).digest('hex'), ...(name ? { sourceName: name } : {}) } });
}
const manifest = Buffer.from(`${JSON.stringify({ repository, revision, license: 'ISC',
  licenseNotes: 'Includes MIT notices for Feather-derived icons; complete upstream LICENSE preserved.',
  changes: [], files: downloads.map(item => item.entry) }, null, 2)}\n`);
for (const { data, entry } of downloads) await checkExisting(entry.filename, data);
for (const { data, entry } of downloads) {
  try { await writeFile(new URL(entry.filename, directory), data, { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; await checkExisting(entry.filename, data); }
  console.log(`${entry.filename}: ${data.length} bytes`);
}
await writeFile(new URL('source.json', directory), manifest);
