import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, copyFileSync, cpSync, writeFileSync, readFileSync } from 'node:fs';

const project = dirname(fileURLToPath(import.meta.url));
const repo = resolve(project, '../../..');
// Each check reads index.html. Isolated fixtures verify every aspect ratio
// without temporarily replacing the production's landscape entry point.
for (const [composition, name] of [['index.html', 'landscape'], ['formats/portrait/index.html', 'portrait'], ['formats/square/index.html', 'square']]) {
  const fixture = join(project, '.verification', name);
  mkdirSync(fixture, { recursive: true });
  writeFileSync(join(fixture, 'index.html'), readFileSync(join(project, composition), 'utf8').replaceAll('="../../', '="'));
  for (const file of ['starter.css', 'starter.js']) copyFileSync(join(project, file), join(fixture, file));
  cpSync(join(project, 'assets'), join(fixture, 'assets'), { recursive: true });
  copyFileSync(join(project, 'hyperframes.json'), join(fixture, 'hyperframes.json'));
  if (process.argv.includes('--prepare-only')) continue;
  const result = spawnSync(process.execPath, [join(repo, 'motion/productions/hyperframes-local.mjs'),
    '--cwd', `motion/productions/_starter/.verification/${name}`, 'check',
    '--json', '--at', '0,0.75,1.2,2,5.9'], {
    cwd: repo, shell: false, windowsHide: true, encoding: 'utf8',
  });
  if (result.error) throw result.error;
  writeFileSync(join(fixture, 'check-output.txt'), result.stdout + result.stderr);
  console.log(`${name}: check exit ${result.status}; ${fixture}/check-output.txt`);
  if (result.status !== 0) {
    console.error(result.stdout + result.stderr);
    process.exit(result.status ?? 1);
  }
}
