/**
 * Config and paths for the Oktober CLI.
 *
 * Responsibilities:
 * - Find the project root (folder with oktober.config.json) from cwd upward.
 * - Load oktober.config.json with defaults (autonomy, wait timeouts, poll
 *   interval, projectsRoot, motion formats) and expose resolved absolute paths
 *   for .oktober/{tasks,inbox/*,board.md,goals.md,decisions.md}.
 * - Tell hub from project (`role` field) and resolve the hub path of a project.
 *
 * Does NOT handle: reading or writing messages (bus.mjs), tasks (board.mjs).
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CONFIG_FILE = 'oktober.config.json';
export const AGENTS = ['claude', 'codex', 'human'];

const DEFAULTS = {
  name: 'Oktober',
  role: 'project',
  projectsRoot: '../Oktober-Projekte',
  autonomy: 'until-goal',
  wait: { claudeTimeoutSeconds: 540, codexTimeoutSeconds: 280, pollSeconds: 2 },
};

/** Walk up from `start` to the folder holding oktober.config.json. */
export function findRoot(start = process.cwd()) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, CONFIG_FILE))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** The folder this CLI file lives in belongs to: <root>/.oktober/bin/lib -> <root>. */
export function cliRoot() {
  return resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
}

export function loadConfig(root) {
  let raw = {};
  const file = join(root, CONFIG_FILE);
  if (existsSync(file)) {
    const text = readFileSync(file, 'utf8').replace(/^﻿/, '');
    try {
      raw = JSON.parse(text);
    } catch (err) {
      throw new Error(`${CONFIG_FILE} ist kein gültiges JSON: ${err.message}`);
    }
  }
  return { ...DEFAULTS, ...raw, wait: { ...DEFAULTS.wait, ...(raw.wait || {}) } };
}

/** Absolute paths of the shared memory below `root`. */
export function paths(root) {
  const ok = join(root, '.oktober');
  const inbox = Object.fromEntries(AGENTS.map((a) => [a, join(ok, 'inbox', `to-${a}`)]));
  return {
    root,
    oktober: ok,
    tasks: join(ok, 'tasks'),
    inbox,
    board: join(ok, 'board.md'),
    goals: join(ok, 'goals.md'),
    decisions: join(ok, 'decisions.md'),
    bin: join(ok, 'bin'),
  };
}

/** Root + config + paths in one call; throws if no project is found. */
export function context(start) {
  const root = findRoot(start);
  if (!root) throw new Error(`Kein Oktober-Projekt gefunden (${CONFIG_FILE} fehlt in ${resolve(start || process.cwd())} und darüber).`);
  const config = loadConfig(root);
  return { root, config, paths: paths(root), isHub: config.role === 'hub', hub: hubPath(root, config) };
}

/** Hub folder: the root itself for the hub, else config.hub if it still exists. */
export function hubPath(root, config = loadConfig(root)) {
  if (config.role === 'hub') return root;
  if (config.hub && existsSync(join(config.hub, CONFIG_FILE))) return resolve(config.hub);
  return null;
}
