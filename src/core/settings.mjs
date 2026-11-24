/**
 * Owner settings in %APPDATA%\Oktober\settings.json (Settings in src/contract.md).
 *
 * Per owner, not per project: hub folder, projects folder, agent models.
 * Validation refuses unsupported model/effort combinations with a German
 * message and never substitutes a value silently (D-011).
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';

export const CLAUDE_EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
export const CODEX_EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max', 'ultra'];
/** Codex models with known effort support (Codex's model cache, D-011). Others are accepted unchecked. */
export const CODEX_MODELS = {
  'gpt-6.2-astra': ['max', 'ultra'],
  'gpt-6.2-sol': ['max', 'ultra'],
  'gpt-6.1-sol': ['max', 'ultra'],
  'gpt-6-astra': ['max', 'ultra'],
  'gpt-6-luna': ['max'],
};
const MODEL_RE = /^[A-Za-z0-9][\w.:\-[\]]{0,79}$/;
const RECENT_MAX = 8;

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch {
    return null;
  }
};

/** The hub: given path, else <home>\Desktop\oktober if it is an Oktober hub. */
export function detectHub(env = process.env) {
  const home = env.USERPROFILE || env.HOME || '';
  const candidate = join(home, 'Desktop', 'oktober');
  const cfg = readJson(join(candidate, 'oktober.config.json'));
  return cfg && cfg.role === 'hub' ? candidate : null;
}

/** Projects folder of a hub: its config `projectsRoot`, relative to the hub. */
export function projectsPathOf(hub) {
  if (!hub) return null;
  const cfg = readJson(join(hub, 'oktober.config.json')) || {};
  const rel = cfg.projectsRoot || '../Oktober-Projekte';
  return isAbsolute(rel) ? rel : resolve(hub, rel);
}

export function defaultSettings(env = process.env) {
  const hubPath = detectHub(env);
  return {
    hubPath,
    projectsPath: projectsPathOf(hubPath),
    autoStartAgents: true,
    agents: {
      // Hub D-023/D-026: the formula pins full IDs; every Claude subagent runs on Opus 5.5.
      claude: { model: 'claude-opus-5-5', effort: 'xhigh', subagentModel: 'claude-opus-5-5' },
      // fullAccess: no approval prompts, no sandbox (owner D-016: Oktober runs unattended).
      codex: { model: 'gpt-6.2-astra', effort: 'high', subagentModel: 'gpt-6.2-astra', fullAccess: true },
    },
    recent: [],
  };
}

function checkModel(value, label, { optional = false } = {}) {
  if (optional && value === '') return '';
  if (typeof value !== 'string' || !MODEL_RE.test(value)) throw new Error(`${label}: „${value}“ ist kein gültiger Modellname.`);
  return value;
}

/** Validate a complete settings object; returns it or throws a German Error. */
export function validateSettings(s) {
  const out = structuredClone(s);
  for (const key of ['hubPath', 'projectsPath']) {
    if (out[key] !== null && (typeof out[key] !== 'string' || !isAbsolute(out[key]))) {
      throw new Error(`${key === 'hubPath' ? 'Oktober-Ordner' : 'Projektordner'}: bitte einen vollständigen Pfad angeben.`);
    }
  }
  if (typeof out.autoStartAgents !== 'boolean') throw new Error('autoStartAgents muss ja oder nein sein.');

  const c = out.agents?.claude;
  const x = out.agents?.codex;
  if (!c || !x) throw new Error('Agenten-Einstellungen fehlen.');
  checkModel(c.model, 'Claude-Modell');
  checkModel(c.subagentModel, 'Claude-Subagenten-Modell', { optional: true });
  if (!CLAUDE_EFFORTS.includes(c.effort)) throw new Error(`Claude kennt den Aufwand „${c.effort}“ nicht (erlaubt: ${CLAUDE_EFFORTS.join(', ')}).`);
  checkModel(x.model, 'Codex-Modell');
  checkModel(x.subagentModel ?? '', 'Codex-Subagenten-Modell', { optional: true });
  if (typeof x.fullAccess !== 'boolean') throw new Error('Codex-Vollzugriff muss ja oder nein sein.');
  if (!CODEX_EFFORTS.includes(x.effort)) throw new Error(`Codex kennt den Aufwand „${x.effort}“ nicht (erlaubt: ${CODEX_EFFORTS.join(', ')}).`);
  const known = CODEX_MODELS[x.model];
  if (known && ['max', 'ultra'].includes(x.effort) && !known.includes(x.effort)) {
    throw new Error(`${x.model} unterstützt den Aufwand „${x.effort}“ nicht (möglich: ${known.join(', ')}).`);
  }

  if (!Array.isArray(out.recent) || out.recent.some((p) => typeof p !== 'string')) throw new Error('Liste der letzten Projekte ist ungültig.');
  out.recent = [...new Set(out.recent)].slice(0, RECENT_MAX);
  return out;
}

/** Shallow merge per top-level key; `agents` merges per agent. */
export function mergeSettings(current, patch = {}) {
  const next = { ...current };
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in current)) throw new Error(`Unbekannte Einstellung „${k}“.`);
    if (k === 'agents') {
      next.agents = {
        claude: { ...current.agents.claude, ...(v?.claude || {}) },
        codex: { ...current.agents.codex, ...(v?.codex || {}) },
      };
    } else next[k] = v;
  }
  return validateSettings(next);
}

export function createSettingsStore(dir, { env = process.env } = {}) {
  const file = join(dir, 'settings.json');
  let current;

  function load() {
    const defaults = defaultSettings(env);
    const raw = existsSync(file) ? readJson(file) : null;
    try {
      current = raw ? mergeSettings(defaults, pick(raw, defaults)) : defaults;
    } catch {
      current = defaults; // broken file: start from defaults, the file is rewritten on the next set()
    }
    if (current.hubPath && !current.projectsPath) current.projectsPath = projectsPathOf(current.hubPath);
    return current;
  }

  function save() {
    mkdirSync(dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(current, null, 2)}\n`);
    renameSync(tmp, file);
  }

  load();
  return {
    file,
    get: () => structuredClone(current),
    set(patch) {
      current = mergeSettings(current, patch);
      save();
      return structuredClone(current);
    },
    /** Move a project to the front of `recent`. */
    touchRecent(path) {
      current = mergeSettings(current, { recent: [path, ...current.recent.filter((p) => p !== path)] });
      save();
      return structuredClone(current);
    },
  };
}

/** Keep only known keys from a stored file, so an old or foreign key never blocks loading. */
function pick(raw, defaults) {
  const out = {};
  for (const k of Object.keys(defaults)) if (k in raw) out[k] = raw[k];
  return out;
}
