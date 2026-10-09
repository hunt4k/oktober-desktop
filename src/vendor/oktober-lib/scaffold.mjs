/**
 * Project creation and sync.
 *
 * Responsibilities:
 * - newProject(name, {idea, dir}): slugify, create <projectsRoot>/<slug>/,
 *   copy hub-managed files (CLAUDE.md, AGENTS.md, OKTOBER.md, start.bat,
 *   start-einfach.bat, einrichten.bat, start.sh, .gitattributes, .oktober/bin/, .claude/, .agents/, .codex/, brand/), then
 *   templates/project/ with {{NAME}}, {{SLUG}}, {{IDEA}}, {{HUB_PATH}},
 *   {{DATE}} replaced; git init + first commit "[oktober] project created".
 * - Refuse to overwrite an existing folder.
 * - sync(target, {brand}): re-copy hub-managed files into existing projects;
 *   never touch .oktober memory, PROJECT-BRIEF.md, MASTER-PROMPT.md, IDEE.md or
 *   project code; brand/ only with --brand. .claude/settings.json: merge the
 *   allow-lists (union), never drop project entries. Report what changed.
 * - Do not copy templates/project/MANIFEST.txt into projects.
 * - Keep .bat files byte-identical (CRLF).
 *
 * `--dir <path>` is the parent folder for the new project (overrides
 * projectsRoot); the project itself is always <parent>/<slug>.
 *
 * Does NOT handle: launching the agents (launch.mjs).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { CONFIG_FILE, cliRoot, findRoot, hubPath, loadConfig } from './config.mjs';
import { slugify } from './bus.mjs';

/** Files and folders the hub owns in every project (OKTOBER.md §3). */
export const HUB_FILES = ['CLAUDE.md', 'AGENTS.md', 'OKTOBER.md', 'start.bat', 'start-terminal.bat', 'start-einfach.bat', 'einrichten.bat', 'start.sh', '.gitattributes'];
export const HUB_DIRS = ['.oktober/bin', '.claude', '.agents', '.codex'];
export const BRAND_DIR = 'brand';
const SETTINGS = '.claude/settings.json';
/** Never copied out of the hub (machine-local or generated). */
const SKIP_NAMES = new Set(['settings.local.json', 'node_modules', '.git', '.DS_Store', 'Thumbs.db', 'desktop.ini']);
const TEXT_EXT = /\.(md|json|txt|html|css|mjs|js|sh|yml|yaml)$/i;

const today = () => new Date().toISOString().slice(0, 10);

/** The hub this CLI belongs to (the hub itself, or a project's recorded hub). */
export function resolveHub(start = cliRoot()) {
  const root = findRoot(start);
  if (!root) throw new Error('Hub nicht gefunden.');
  const hub = hubPath(root, loadConfig(root));
  if (!hub || !existsSync(join(hub, 'templates', 'project'))) throw new Error(`Hub nicht gefunden oder ohne templates/project (${root}).`);
  return hub;
}

function isInside(child, parent) {
  const rel = relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

/** All files below `dir` as paths relative to it (skips SKIP_NAMES). */
function walk(dir, base = dir, out = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_NAMES.has(ent.name)) continue;
    const full = join(dir, ent.name);
    if (ent.isDirectory()) walk(full, base, out);
    else if (ent.isFile()) out.push(relative(base, full));
  }
  return out;
}

/** Write `data` to `dest` if it differs; returns true when something changed. */
function put(dest, data) {
  if (existsSync(dest)) {
    const cur = readFileSync(dest);
    if (cur.equals(Buffer.isBuffer(data) ? data : Buffer.from(data))) return false;
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, data);
  return true;
}

/** Byte-exact copy of one hub path (file or folder) into `target`. */
function copyHubPath(hub, target, relPath, changed, { skip = () => false } = {}) {
  const src = join(hub, relPath);
  if (!existsSync(src)) throw new Error(`Hub-Datei fehlt: ${relPath}`);
  const files = statSync(src).isDirectory() ? walk(src).map((f) => join(relPath, f)) : [relPath];
  for (const f of files) {
    const norm = f.split(sep).join('/');
    if (skip(norm)) continue;
    if (put(join(target, f), readFileSync(join(hub, f)))) changed.push(norm);
  }
}

/** Replace {{KEY}} placeholders; JSON files get JSON-escaped values. */
export function fillPlaceholders(text, vars, isJson = false) {
  return text.replace(/\{\{([A-Z_]+)\}\}/g, (m, key) => {
    if (!(key in vars)) return m;
    const v = String(vars[key]);
    return isJson ? JSON.stringify(v).slice(1, -1) : v;
  });
}

// ---------- settings.json merge ----------

const uniq = (arr) => {
  const seen = new Set();
  return arr.filter((x) => {
    const k = typeof x === 'string' ? x : JSON.stringify(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

/**
 * Hub settings win for scalar keys; permission lists are united; hook entries
 * per event are united so project-specific hooks survive a sync.
 */
export function mergeSettings(project, hub) {
  const out = { ...project, ...hub };
  const perms = {};
  for (const key of new Set([...Object.keys(project.permissions || {}), ...Object.keys(hub.permissions || {})])) {
    const a = project.permissions?.[key];
    const b = hub.permissions?.[key];
    perms[key] = Array.isArray(a) || Array.isArray(b) ? uniq([...(b || []), ...(a || [])]) : b ?? a;
  }
  if (Object.keys(perms).length) out.permissions = perms;
  const hooks = {};
  for (const ev of new Set([...Object.keys(project.hooks || {}), ...Object.keys(hub.hooks || {})])) {
    hooks[ev] = uniq([...(hub.hooks?.[ev] || []), ...(project.hooks?.[ev] || [])]);
  }
  if (Object.keys(hooks).length) out.hooks = hooks;
  return out;
}

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
}

function syncSettings(hub, target, changed) {
  const src = join(hub, SETTINGS);
  const dest = join(target, SETTINGS);
  if (!existsSync(src)) return;
  let merged = readJson(src);
  if (existsSync(dest)) {
    try {
      merged = mergeSettings(readJson(dest), merged);
    } catch (err) {
      throw new Error(`${SETTINGS} im Projekt ist kein gültiges JSON (${err.message}); bitte reparieren, sync hat nichts überschrieben.`);
    }
  }
  if (put(dest, JSON.stringify(merged, null, 2) + '\n')) changed.push(SETTINGS);
}

// ---------- git ----------

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function hasIdentity(cwd) {
  try {
    return Boolean(git(cwd, ['config', 'user.email']).trim() && git(cwd, ['config', 'user.name']).trim());
  } catch {
    return false;
  }
}

/** git init + first commit; works without a global identity. */
export function gitInit(target, message = '[oktober] project created') {
  git(target, ['init', '-q']);
  const id = hasIdentity(target) ? [] : ['-c', 'user.name=Oktober', '-c', 'user.email=oktober@localhost'];
  git(target, ['add', '-A']);
  git(target, [...id, 'commit', '-q', '-m', message]);
}

// ---------- new ----------

export function newProject(name, { idea, dir, hub = resolveHub(), git: doGit = true, date = today() } = {}) {
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Projektname fehlt.');
  const cleanIdea = String(idea || '').trim();
  if (!cleanIdea) throw new Error('Idee fehlt (--idea "<text>").');
  const slug = slugify(cleanName, 60);
  const config = loadConfig(hub);
  const parent = resolve(dir ? resolve(dir) : resolve(hub, config.projectsRoot || '../Oktober-Projekte'));
  const target = join(parent, slug);

  if (isInside(target, hub)) throw new Error(`Projekte dürfen nicht im Hub liegen (${target}); sonst lädt Claude die Hub-CLAUDE.md doppelt.`);
  if (existsSync(target) && (!statSync(target).isDirectory() || readdirSync(target).length)) {
    throw new Error(`Ziel existiert schon und ist nicht leer: ${target}`);
  }
  // Validate every source before writing anything.
  const tpl = join(hub, 'templates', 'project');
  for (const p of [...HUB_FILES, ...HUB_DIRS, BRAND_DIR]) {
    if (!existsSync(join(hub, p))) throw new Error(`Hub-Datei fehlt: ${p}`);
  }
  if (!existsSync(tpl)) throw new Error('templates/project fehlt im Hub.');

  mkdirSync(target, { recursive: true });
  const changed = [];
  for (const p of [...HUB_FILES, ...HUB_DIRS, BRAND_DIR]) copyHubPath(hub, target, p, changed);

  const vars = { NAME: cleanName, SLUG: slug, IDEA: cleanIdea, HUB_PATH: hub, DATE: date };
  for (const rel of walk(tpl)) {
    const norm = rel.split(sep).join('/');
    if (norm === 'MANIFEST.txt') continue;
    let data = readFileSync(join(tpl, rel));
    if (TEXT_EXT.test(rel) || norm === '.gitignore') {
      const text = data.toString('utf8');
      if (text.includes('{{')) data = Buffer.from(fillPlaceholders(text, vars, rel.endsWith('.json')), 'utf8');
    }
    put(join(target, rel), data);
  }
  if (doGit) gitInit(target);
  return { target, slug };
}

async function ask(question) {
  if (!process.stdin.isTTY) return '';
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

export async function newCommand({ name, idea, dir, noStart }) {
  let n = String(name || '').trim();
  if (!n) n = await ask('Projektname: ');
  let i = String(idea || '').trim();
  if (!i) i = await ask('Idee in einem Satz: ');
  if (!n || !i) throw new Error('Name und Idee werden gebraucht: new "<Name>" --idea "<text>"');
  const { target } = newProject(n, { idea: i, dir });
  console.log(`[oktober] Projekt angelegt: ${target}`);
  if (noStart) {
    console.log(`[oktober] Starten: node .oktober/bin/oktober.mjs start "${target}"  (oder dort start.bat)`);
    return 0;
  }
  const { start } = await import('./launch.mjs');
  if (typeof start !== 'function') {
    console.log(`[oktober] start ist noch nicht gebaut. Bitte im Projektordner start.bat doppelklicken.`);
    return 0;
  }
  return start(target);
}

// ---------- sync ----------

/** Projects below the hub's projectsRoot (folders with a project config). */
export function listProjects(hub = resolveHub()) {
  const parent = resolve(hub, loadConfig(hub).projectsRoot || '../Oktober-Projekte');
  if (!existsSync(parent)) return [];
  return readdirSync(parent, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(parent, d.name, CONFIG_FILE)))
    .map((d) => join(parent, d.name))
    .filter((p) => loadConfig(p).role !== 'hub');
}

export function syncProject(target, { brand = false, hub = resolveHub() } = {}) {
  const dest = resolve(target);
  if (!existsSync(join(dest, CONFIG_FILE))) throw new Error(`Kein Oktober-Projekt: ${dest}`);
  if (resolve(dest) === resolve(hub) || loadConfig(dest).role === 'hub') throw new Error('sync in den Hub selbst ist nicht erlaubt.');
  const changed = [];
  for (const f of HUB_FILES) copyHubPath(hub, dest, f, changed);
  copyHubPath(hub, dest, '.oktober/bin', changed);
  copyHubPath(hub, dest, '.agents', changed);
  copyHubPath(hub, dest, '.codex', changed);
  copyHubPath(hub, dest, '.claude', changed, { skip: (p) => p === SETTINGS });
  syncSettings(hub, dest, changed);
  if (brand) copyHubPath(hub, dest, BRAND_DIR, changed);
  return changed;
}

export async function syncCommand({ target, all, brand }) {
  const hub = resolveHub();
  let targets;
  if (all) targets = listProjects(hub);
  else if (target) targets = [resolve(target)];
  else {
    const here = findRoot();
    if (!here || resolve(here) === resolve(hub)) throw new Error('Ziel fehlt: sync <projektpfad> oder sync --all');
    targets = [here];
  }
  if (!targets.length) {
    console.log('[oktober] Keine Projekte gefunden.');
    return 0;
  }
  let failed = 0;
  for (const t of targets) {
    try {
      const changed = syncProject(t, { brand, hub });
      console.log(`[oktober] ${t}: ${changed.length ? `${changed.length} Datei(en) aktualisiert` : 'schon aktuell'}`);
      for (const c of changed) console.log(`  ~ ${c}`);
    } catch (err) {
      failed++;
      console.error(`[oktober] ${t}: ${err.message}`);
    }
  }
  return failed ? 1 : 0;
}
