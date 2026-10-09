/**
 * Projects: list, inspect and create Oktober projects.
 * Creation uses the vendored hub scaffold (`newProject`, no start), so a new
 * project is identical to `oktober new --no-start`. Hub files are copied as
 * data; no hub JavaScript is executed (D-009).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { newProject } from '../vendor/oktober-lib/scaffold.mjs';
import { which } from '../vendor/oktober-lib/doctor.mjs';
import { createStateReader } from './state.mjs';
import { agentEnv } from './agents.mjs';

const CONFIG_FILE = 'oktober.config.json';

function readConfig(dir) {
  try {
    return JSON.parse(readFileSync(join(dir, CONFIG_FILE), 'utf8').replace(/^﻿/, ''));
  } catch {
    return null;
  }
}

export function isProject(dir) {
  return Boolean(dir) && existsSync(join(dir, CONFIG_FILE)) && existsSync(join(dir, '.oktober'));
}

/** Display name: `# <name> — …` heading of the brief or idea, else config name, else folder. */
function displayName(dir, cfg) {
  for (const f of ['PROJECT-BRIEF.md', 'IDEE.md']) {
    try {
      const text = readFileSync(join(dir, f), 'utf8');
      const m = /^#\s+(.+?)(?:\s+[—–-]\s+.*)?$/m.exec(text);
      if (m && !/^NOT YET WRITTEN/.test(m[1])) return m[1].trim();
    } catch {}
  }
  return cfg?.name || basename(dir);
}

export function summarize(dir, { lastOpened = null } = {}) {
  const cfg = readConfig(dir) || {};
  let goalTitle = null;
  try {
    goalTitle = createStateReader(dir).read().state.currentGoal?.title ?? null;
  } catch {}
  return {
    path: dir,
    name: displayName(dir, cfg),
    slug: cfg.slug || basename(dir),
    isHub: cfg.role === 'hub',
    lastOpened,
    goalTitle,
  };
}

/** Hub + every project folder below projectsPath; most recently opened first. */
export function listProjects({ hubPath, projectsPath, opened = {}, recent = [] }) {
  const dirs = [];
  if (projectsPath && existsSync(projectsPath)) {
    for (const d of readdirSync(projectsPath, { withFileTypes: true })) {
      const full = join(projectsPath, d.name);
      if (d.isDirectory() && isProject(full) && readConfig(full)?.role !== 'hub') dirs.push(full);
    }
  }
  if (hubPath && isProject(hubPath)) dirs.push(hubPath);
  for (const p of Object.keys(opened)) if (!dirs.includes(p) && isProject(p)) dirs.push(p);
  for (const p of recent) if (!dirs.includes(p) && isProject(p)) dirs.push(p);
  return dirs
    .map((d) => summarize(d, { lastOpened: opened[d] || null }))
    .sort((a, b) => String(b.lastOpened || '').localeCompare(String(a.lastOpened || '')) || Number(a.isHub) - Number(b.isHub) || a.name.localeCompare(b.name, 'de'));
}

/** Create like `oktober new --no-start`. Returns the ProjectSummary. */
export function createProject({ name, idea }, { hubPath, projectsPath }) {
  if (!hubPath || !isProject(hubPath) || readConfig(hubPath)?.role !== 'hub') {
    throw new Error('Der Oktober-Ordner (Hub) wurde nicht gefunden. Bitte in den Einstellungen festlegen.');
  }
  if (!String(name ?? '').trim()) throw new Error('Bitte gib dem Projekt einen Namen.');
  if (!String(idea ?? '').trim()) throw new Error('Bitte beschreib die Idee in einem Satz.');
  const { target } = newProject(String(name), {
    idea: String(idea),
    dir: projectsPath ? resolve(projectsPath) : undefined,
    hub: hubPath,
    git: true,
  });
  return summarize(target);
}

/** Tool check for the start screen (ToolCheck in src/contract.md). */
export function checkTools({ hubPath, env = process.env, find = which }) {
  const runEnv = agentEnv(env);
  const spec = [
    ['node', true],
    ['git', true],
    ['claude', true],
    ['codex', true],
    ['wt', false],
    ['ffmpeg', false],
  ];
  const tools = spec.map(([name, required]) => {
    const path = find(name, runEnv);
    return { name, found: Boolean(path), path: path || null, required };
  });
  const einrichten = hubPath ? join(hubPath, 'einrichten.bat') : null;
  return {
    ok: tools.every((t) => t.found || !t.required),
    tools,
    einrichtenPath: einrichten && existsSync(einrichten) ? einrichten : null,
  };
}
