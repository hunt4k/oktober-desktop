import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const revision = 'e3a3d4c57d5ecc01453a575621882a384c1995a3';
const base = `https://raw.githubusercontent.com/rsms/inter/${revision}/`;
const directory = new URL('./', import.meta.url);
const files = [
  ['InterVariable.woff2', 'docs/font-files/InterVariable.woff2'],
  ['InterVariable-Italic.woff2', 'docs/font-files/InterVariable-Italic.woff2'],
  ['LICENSE-Inter.txt', 'LICENSE.txt'],
];

await mkdir(directory, { recursive: true });
const sources = [];
for (const [filename, path] of files) {
  const url = `${base}${path}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Inter download failed: ${response.status} ${path}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (filename.endsWith('.woff2') && data.subarray(0, 4).toString() !== 'wOF2') {
    throw new Error(`Invalid WOFF2 data: ${filename}`);
  }
  if (filename.endsWith('.txt') && !data.toString().includes('SIL OPEN FONT LICENSE Version 1.1')) {
    throw new Error('Inter license text could not be verified');
  }
  const target = new URL(filename, directory);
  let existing;
  try { existing = await readFile(target); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (existing && !existing.equals(data)) throw new Error(`Refusing to overwrite changed asset: ${filename}`);
  if (!existing) await writeFile(target, data, { flag: 'wx' });
  sources.push({ filename, url, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') });
  console.log(`${filename}: ${data.length} bytes`);
}
const manifest = {
  name: 'Inter', version: '4.1', repository: 'https://github.com/rsms/inter',
  revision, license: 'OFL-1.1', approval: 'Local D-008; inherited Hub D-018 font exception',
  changes: 'Unmodified upstream font and license files', files: sources,
};
await writeFile(new URL('source.json', directory), `${JSON.stringify(manifest, null, 2)}\n`);
