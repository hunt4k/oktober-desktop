import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';

const project = dirname(fileURLToPath(import.meta.url));
const repo = resolve(project, '../../..');
mkdirSync(join(project, 'renders'), { recursive: true });
for (const [composition, name] of [['index.html', 'landscape'], ['formats/portrait/index.html', 'portrait'], ['formats/square/index.html', 'square']]) {
  const result = spawnSync(process.execPath, [join(repo, 'motion/productions/hyperframes-local.mjs'),
    '--cwd', 'motion/productions/_starter', 'render', '--composition', composition,
    '--output', `renders/${name}.mp4`, '--fps', '30', '--quality', 'looks'], {
    cwd: repo, shell: false, windowsHide: true, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  const log = result.stdout + result.stderr;
  writeFileSync(join(project, 'renders', `${name}.render.log`), log);
  console.log(`${name}: render exit ${result.status}`);
  console.log(log.split('\n').filter(line => /Lint:|video · rendered|capture ·/.test(line)).join('\n'));
  if (result.status !== 0 || /Lint:\s+[1-9]\d* error/.test(log)) {
    console.error(log);
    process.exit(result.status || 1);
  }
}
