/**
 * Environment and project checks.
 *
 * Responsibilities:
 * - Required: node (>= 22), git, claude, codex (>= MIN_CODEX), wt (Windows only).
 *   Optional: ffmpeg (motion rendering), graphify (base skill CLI). Print OK / MISSING + install hint,
 *   in German, one line each; exit 1 if a required tool is missing.
 * - --project <path>: verify every path from templates/project/MANIFEST.txt
 *   exists in that project; list the missing ones.
 * - Warn (not fail) if the folder is inside OneDrive.
 *
 * Does NOT handle: installing anything.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
import { cliRoot, findRoot, hubPath, loadConfig } from './config.mjs';

const WIN = process.platform === 'win32';
export const MIN_NODE = 22;
/** First Codex CLI that may use the pinned GPT-6.2 models (manager launchers). */
export const MIN_CODEX = '0.172.0';

/** True when dotted version `v` is lower than `min` (numeric per part). */
export function olderThan(v, min) {
  const a = v.split('.').map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0);
  }
  return false;
}

/** The same extra folders .oktober/bin/launch/paths.bat adds on Windows. */
export function extraBinDirs(env = process.env) {
  if (!WIN) return [join(env.HOME || '', '.local', 'bin')];
  const e = (k) => env[k] || '';
  return [
    join(e('ProgramFiles'), 'Git', 'cmd'),
    join(e('ProgramFiles'), 'nodejs'),
    join(e('LOCALAPPDATA'), 'Microsoft', 'WinGet', 'Links'),
    join(e('APPDATA'), 'npm'),
    join(e('LOCALAPPDATA'), 'Programs', 'OpenAI', 'Codex', 'bin'),
    join(e('USERPROFILE'), '.local', 'bin'),
    join(e('LOCALAPPDATA'), 'Microsoft', 'WindowsApps'),
  ];
}

/** Locate an executable on PATH (plus the usual install folders); no shell, no spawn. */
export function which(cmd, env = process.env) {
  const dirs = [...(env.PATH || env.Path || '').split(delimiter), ...extraBinDirs(env)].filter(Boolean);
  const exts = WIN ? (env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean) : [''];
  for (const dir of dirs) {
    for (const ext of exts) {
      const file = join(dir, cmd + ext.toLowerCase());
      try {
        if (statSync(file).isFile()) return file;
      } catch {}
    }
  }
  // App execution aliases (wt.exe in WindowsApps) are reparse points Node cannot stat.
  if (WIN) {
    try {
      const out = execFileSync('where.exe', [cmd], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'], env });
      const first = out.split(/\r?\n/).find(Boolean);
      if (first) return first.trim();
    } catch {}
  }
  return null;
}

const TOOLS = [
  { name: 'node', required: true, hint: 'https://nodejs.org (Version 22 oder neuer)' },
  { name: 'git', required: true, hint: 'https://git-scm.com oder einrichten.bat' },
  { name: 'claude', required: true, hint: 'PowerShell: irm https://claude.ai/install.ps1 | iex  (oder einrichten.bat)' },
  { name: 'codex', required: true, hint: 'PowerShell: irm https://chatgpt.com/codex/install.ps1 | iex  (oder einrichten.bat)' },
  { name: 'wt', required: WIN, winOnly: true, hint: 'Windows Terminal aus dem Microsoft Store; ersatzweise start-einfach.bat' },
  { name: 'ffmpeg', required: false, hint: 'nur für Motion-Rendering: winget install Gyan.FFmpeg' },
  { name: 'graphify', required: false, hint: 'Grundskill graphify: uv tool install graphifyy==0.9.115 (installiert sich sonst beim ersten Aufruf)' },
];

function version(name, file) {
  if (name === 'node') return process.version;
  if (!['git', 'ffmpeg', 'codex'].includes(name)) return '';
  try {
    const out = execFileSync(file, [name === 'ffmpeg' ? '-version' : '--version'], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split('\n')[0].trim();
  } catch {
    return '';
  }
}

/** Check all tools. Returns [{ name, required, ok, detail, hint }]. */
export function checkTools(env = process.env) {
  const results = [];
  for (const t of TOOLS) {
    if (t.winOnly && !WIN) continue;
    const file = t.name === 'node' ? process.execPath : which(t.name, env);
    let ok = Boolean(file);
    let detail = file ? version(t.name, file) || file : '';
    const codexVersion = t.name === 'codex' && detail.match(/d+.d+.d+/)?.[0];
    if (codexVersion && olderThan(codexVersion, MIN_CODEX)) {
      ok = false;
      detail = `${codexVersion} ist zu alt (GPT-6.2 braucht ${MIN_CODEX} oder neuer)`;
    }
    if (t.name === 'node') {
      const major = Number(process.versions.node.split('.')[0]);
      if (major < MIN_NODE) {
        ok = false;
        detail = `${process.version} ist zu alt`;
      }
    }
    results.push({ name: t.name, required: t.required, ok, detail, hint: t.hint });
  }
  return results;
}

/** Paths listed in templates/project/MANIFEST.txt (hub). */
export function readManifest(hub) {
  const file = join(hub, 'templates', 'project', 'MANIFEST.txt');
  if (!existsSync(file)) throw new Error(`MANIFEST.txt nicht gefunden: ${file}`);
  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

/** Missing manifest entries in `project`. A trailing slash means directory. */
export function checkProject(project, hub) {
  const missing = [];
  for (const entry of readManifest(hub)) {
    const p = join(project, entry.replace(/\/$/, ''));
    let ok = false;
    try {
      const st = statSync(p);
      ok = entry.endsWith('/') ? st.isDirectory() : st.isFile();
    } catch {}
    if (!ok) missing.push(entry);
  }
  return missing;
}

function resolveHub(project) {
  const own = cliRoot();
  if (existsSync(join(own, 'templates', 'project', 'MANIFEST.txt'))) return own;
  const root = findRoot(project);
  const hub = root && hubPath(root, loadConfig(root));
  if (hub) return hub;
  throw new Error('Hub nicht gefunden (templates/project/MANIFEST.txt). Bitte doctor --project aus dem Hub aufrufen.');
}

/** CLI entry. Returns the exit code. */
export function doctor({ project, log = console.log } = {}) {
  let failed = false;
  log('Oktober doctor - Werkzeuge');
  for (const r of checkTools()) {
    const tag = r.ok ? 'OK    ' : r.required ? 'FEHLT ' : 'fehlt ';
    log(`  [${tag}] ${r.name.padEnd(7)} ${r.ok ? r.detail : `${r.required ? '' : '(optional) '}-> ${r.detail ? r.detail + '; ' : ''}${r.hint}`}`);
    if (!r.ok && r.required) failed = true;
  }
  const here = resolve(project || findRoot() || process.cwd());
  if (/[\\/]OneDrive[^\\/]*[\\/]/i.test(here + '/')) {
    log(`  [Hinweis] ${here} liegt in OneDrive. Oktober funktioniert, aber Sync kann Dateien kurz sperren.`);
  }
  if (project) {
    const dir = resolve(project);
    log(`Projekt: ${dir}`);
    if (!existsSync(dir)) {
      log('  [FEHLT ] Ordner existiert nicht');
      return 1;
    }
    const missing = checkProject(dir, resolveHub(dir));
    if (missing.length) {
      failed = true;
      for (const m of missing) log(`  [FEHLT ] ${m}`);
    } else {
      log('  [OK    ] alle Pfade aus MANIFEST.txt vorhanden');
    }
  }
  log(failed ? 'Ergebnis: es fehlt etwas (siehe oben).' : 'Ergebnis: alles bereit.');
  return failed ? 1 : 0;
}
