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
const hexColors = [...css.matchAll(/#[\da-f]{6}\b/gi)].map(match => match[0]);
for (const color of hexColors) assert.equal(color.slice(1, 3).toLowerCase(), color.slice(3, 5).toLowerCase());
for (const color of hexColors) assert.equal(color.slice(3, 5).toLowerCase(), color.slice(5, 7).toLowerCase());

function luminance(hex) {
  const channel = Number.parseInt(hex.slice(1, 3), 16) / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}
const checks = [
  ['Primary text / surface', '#F2F2F2', '#151515', 4.5],
  ['Secondary text / hover', '#B7B7B7', '#292929', 4.5],
  ['Muted text / hover', '#949494', '#292929', 4.5],
  ['Control border / hover', '#767676', '#292929', 3],
];
for (const [label, foreground, background, minimum] of checks) {
  assert.ok(css.toLowerCase().includes(foreground.toLowerCase()), `Missing checked color ${foreground}`);
  assert.ok(css.toLowerCase().includes(background.toLowerCase()), `Missing checked surface ${background}`);
  const ratio = (luminance(foreground) + 0.05) / (luminance(background) + 0.05);
  assert.ok(ratio >= minimum, `${label}: contrast ${ratio.toFixed(2)} fails ${minimum}:1`);
  console.log(`${label}: ${ratio.toFixed(2)}:1`);
}
console.log(`Verified ${verified} frozen asset files and grayscale tokens.`);
