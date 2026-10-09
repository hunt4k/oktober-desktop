/**
 * Start both agents for a project.
 *
 * Responsibilities:
 * - start(projectPath): on Windows open the project's start.bat in its own
 *   console window; elsewhere run start.sh.
 * - The launch logic itself lives in start.bat/start.sh and
 *   .oktober/bin/launch/* - those already work; do not duplicate them here.
 *
 * The project path never appears inside a command string: the child runs with
 * cwd = project and calls the launcher by its relative name, so spaces,
 * umlauts, parentheses, & and % in paths cannot break cmd parsing.
 *
 * Does NOT handle: creating projects (scaffold.mjs).
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CONFIG_FILE, findRoot } from './config.mjs';

export function start(projectPath) {
  const target = resolve(projectPath || findRoot() || process.cwd());
  if (!existsSync(join(target, CONFIG_FILE))) throw new Error(`Kein Oktober-Projekt: ${target}`);

  if (process.platform === 'win32') {
    if (!existsSync(join(target, 'start.bat'))) throw new Error(`start.bat fehlt in ${target}`);
    // `start "<title>" start.bat` opens a new console that keeps start.bat's checks and countdown visible.
    const child = spawn('cmd.exe', ['/d', '/c', 'start', '"Oktober - Start"', 'start.bat'], {
      cwd: target,
      detached: true,
      stdio: 'ignore',
      windowsVerbatimArguments: true,
    });
    child.unref();
    console.log(`[oktober] Starte beide Agenten in ${target}`);
    return 0;
  }

  if (!existsSync(join(target, 'start.sh'))) throw new Error(`start.sh fehlt in ${target}`);
  console.log(`[oktober] Starte beide Agenten in ${target}`);
  const r = spawnSync('bash', ['./start.sh'], { cwd: target, stdio: 'inherit' });
  return r.status ?? 1;
}
