#!/usr/bin/env node
/** Pinned local-only HyperFrames wrapper; no credentials, feedback or cloud commands. */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const productionRoot = join(root, 'motion', 'productions');
const args = process.argv.slice(2);
let cwd = root;
if (args[0] === '--cwd') {
  cwd = resolve(root, args[1]);
  args.splice(0, 2);
  if (cwd !== productionRoot && !cwd.startsWith(productionRoot + sep)) throw new Error('Working directory must be inside motion/productions.');
}
const allowed = new Set(['init', 'catalog', 'add', 'lint', 'check', 'snapshot', 'preview', 'render', 'doctor', 'timeline', 'keyframes', 'lock-source', '--version', '--help']);
if (!allowed.has(args[0])) throw new Error('Only local authoring/check/render commands are allowed.');
if (args[0] === 'lock-source') {
  if (cwd === root) throw new Error('A production working directory is required.');
  const commitResponse = await fetch('https://api.github.com/repos/heygen-com/hyperframes/commits/main', { headers: { 'User-Agent': 'oktober-source-lock' } });
  if (!commitResponse.ok) throw new Error(`Source lookup failed: ${commitResponse.status}`);
  const { sha } = await commitResponse.json();
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('Invalid source revision.');
  const response = await fetch(`https://raw.githubusercontent.com/heygen-com/hyperframes/${sha}/LICENSE`);
  if (!response.ok) throw new Error(`License download failed: ${response.status}`);
  const license = await response.text();
  if (!license.includes('Apache License') || !license.includes('Version 2.0')) throw new Error('Unexpected source license.');
  await mkdir(join(cwd, 'sources'), { recursive: true });
  await writeFile(join(cwd, 'sources', 'LICENSE-HyperFrames.txt'), license);
  await writeFile(join(cwd, 'sources', 'revision.json'), JSON.stringify({ repository: 'https://github.com/heygen-com/hyperframes', revision: sha }, null, 2) + '\n');
  console.log(`Source locked: ${sha}`);
  process.exit(0);
}
if (args[0] === 'init') {
  const target = resolve(cwd, args[1] || '');
  if (!target.startsWith(productionRoot + sep)) throw new Error('Init target must be inside motion/productions.');
}
const npmCli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
if (!existsSync(npmCli)) throw new Error('npm-cli.js not found beside Node. Use the official Node/npm installation.');
const child = spawn(process.execPath, [npmCli, 'exec', '--yes', '--cache', join(root, 'tmp', 'hyperframes-cache'),
  '--package=hyperframes@0.8.137', '--', 'hyperframes', ...args], {
  cwd, shell: false, windowsHide: true, stdio: 'inherit',
  env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_SKIP_SKILLS: '1' },
});
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });
