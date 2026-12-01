import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const target = join(dirname(fileURLToPath(import.meta.url)), 'fonts');
const metadataResponse = await fetch('https://api.github.com/repos/adobe-fonts/source-sans/commits/release', {
  headers: { 'User-Agent': 'oktober-font-source-lock' }, signal: AbortSignal.timeout(15000),
});
if (!metadataResponse.ok) throw new Error(`Font source lookup failed: ${metadataResponse.status}`);
const { sha } = await metadataResponse.json();
if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('Invalid font source revision.');
const base = `https://raw.githubusercontent.com/adobe-fonts/source-sans/${sha}`;
const licenseResponse = await fetch(`${base}/LICENSE.md`, { signal: AbortSignal.timeout(15000) });
if (!licenseResponse.ok) throw new Error('Font license download failed.');
const license = await licenseResponse.text();
if (!license.includes('SIL OPEN FONT LICENSE Version 1.1')) throw new Error('Unexpected font license.');
const files = await Promise.all(['Regular', 'It', 'Semibold', 'Bold'].map(async weight => {
  const name = `SourceSans3-${weight}.otf`;
  const response = await fetch(`${base}/OTF/${name}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (data.subarray(0, 4).toString() !== 'OTTO') throw new Error(`Invalid OpenType font: ${name}`);
  return { name, data, sha256: createHash('sha256').update(data).digest('hex') };
}));
await mkdir(target, { recursive: true });
await writeFile(join(target, 'LICENSE-SourceSans3.md'), license);
for (const { name, data } of files) await writeFile(join(target, name), data);
await writeFile(join(target, 'source.json'), JSON.stringify({
  repository: 'https://github.com/adobe-fonts/source-sans', revision: sha, license: 'OFL-1.1',
  files: files.map(({ name, sha256 }) => ({ name, sha256 })),
}, null, 2) + '\n');
console.log(`Saved four Source Sans 3 fonts, OFL-1.1 and revision ${sha}.`);
