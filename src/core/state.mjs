/**
 * ProjectState reader: turns a project's `.oktober/` folder into the
 * `ProjectState` shape of src/contract.md.
 *
 * Reads files as data only (D-009): parsing uses the vendored protocol
 * library, never code from the project. Every file is parsed on its own, so
 * one broken or half-written file never hides the rest; such files are
 * reported in `problems` and the watcher decides when they become an error.
 * Parsed files are cached by path + mtime + size, so polling stays cheap.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { buildActivity } from './activity.mjs';
import { loadConfig, paths as projectPaths } from '../vendor/oktober-lib/config.mjs';
import { parseFrontMatter } from '../vendor/oktober-lib/frontmatter.mjs';
import { isoLocal } from '../vendor/oktober-lib/bus.mjs';

export const CONTRACT_VERSION = 1;
const BOXES = ['claude', 'codex', 'human'];
export const TASK_STATUSES = ['proposed', 'todo', 'doing', 'review', 'done', 'blocked'];
const PRIORITIES = ['P1', 'P2', 'P3'];
const ARCHIVE_LIMIT = 200; // newest archived messages per inbox
const TRANSIENT = new Set(['EBUSY', 'EPERM', 'EACCES', 'EAGAIN']);

/** "2026-10-09 14:30" (local time) -> ISO with offset, or null. */
export function localStampToIso(stamp) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(stamp || '').trim());
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Number.isNaN(d.getTime()) ? null : isoLocal(d);
}

/** Message file name -> ISO time from its YYYYMMDD-HHMMSS prefix, or null. */
function stampFromId(id) {
  const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(id);
  if (!m) return null;
  return isoLocal(new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]));
}

/** Text without `<!-- … -->` blocks (templates keep their example lines in comments). */
export function stripComments(text) {
  return String(text).replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?(?:-->|$)/g, '');
}

/** Parse goals.md: `## G-n title`, `Erfolg: …`, `Priorität: n`. */
export function parseGoals(text) {
  const goals = [];
  let cur = null;
  for (const line of stripComments(text).split('\n')) {
    const h = /^##\s+(G-\d+)\s+(.*)$/.exec(line);
    if (h) {
      cur = { id: h[1], title: h[2].trim(), success: '', priority: 9 };
      goals.push(cur);
      continue;
    }
    if (!cur) continue;
    const s = /^Erfolg:\s*(.*)$/.exec(line);
    if (s) cur.success = s[1].trim();
    const p = /^Priorit(?:ä|ae)t:\s*(\d+)/.exec(line);
    if (p) cur.priority = Number(p[1]);
  }
  return goals;
}

/** Parse decisions.md lines `- <date> · D-nnn · <text> · Grund: <reason> · re: …`, newest first. */
export function parseDecisions(text) {
  const out = [];
  for (const line of stripComments(text).split('\n')) {
    if (!line.startsWith('- ')) continue;
    const parts = line.slice(2).split(' · ').map((p) => p.trim());
    const idx = parts.findIndex((p) => /^D-\d+$/.test(p));
    if (idx < 0) continue;
    const rest = parts.slice(idx + 1).filter((p) => !p.startsWith('re:'));
    const reasonPart = rest.find((p) => p.startsWith('Grund:'));
    out.push({
      id: parts[idx],
      date: parts.slice(0, idx).join(' '),
      text: rest.filter((p) => p !== reasonPart).join(' · '),
      reason: reasonPart ? reasonPart.replace(/^Grund:\s*/, '') : '',
    });
  }
  return out.reverse();
}

/** Parse one task file. Throws on missing front matter or id. */
export function parseTask(text, file) {
  const { data, body } = parseFrontMatter(text);
  if (!data.id || !/^T-\d+$/.test(data.id)) throw new Error('Front Matter ohne gültige id');
  const log = [];
  const logSection = /^## Log\s*\n([\s\S]*)$/m.exec(body);
  if (logSection) {
    for (const line of logSection[1].split('\n')) {
      const m = /^-\s+(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2})\s+(\w+):\s*(.*)$/.exec(line.trim());
      if (m) log.push({ at: localStampToIso(m[1]), who: m[2], text: m[3].trim() });
    }
  }
  const status = TASK_STATUSES.includes(data.status) ? data.status : 'todo';
  const owner = data.owner === 'codex' ? 'codex' : 'claude';
  const last = log.at(-1) || null;
  return {
    id: data.id,
    title: data.title || data.id,
    goal: data.goal || '',
    owner,
    lane: data.lane || '',
    status,
    priority: PRIORITIES.includes(data.priority) ? data.priority : 'P2',
    dependsOn: Array.isArray(data.depends_on) ? data.depends_on : [],
    updated: last?.at || null,
    lastLog: last?.text || null,
    log,
    file,
  };
}

/** Parse one message file (same reading as bus.mjs, plus the archive flag). */
export function parseMessage(text, file, { box, archived }) {
  const { data, body } = parseFrontMatter(text);
  const id = basename(file).replace(/\.md$/, '');
  const heading = /^#\s+(.+)$/m.exec(body);
  const type = String(data.type || '').toUpperCase();
  if (!type) throw new Error('Front Matter ohne type');
  const answers = [...body.matchAll(/^Antwort:\s*(.+)$/gm)];
  return {
    id,
    file,
    box,
    archived,
    from: data.from || '',
    to: data.to || box,
    type,
    task: data.task || '',
    re: data.re || '',
    priority: PRIORITIES.includes(String(data.priority).toUpperCase()) ? String(data.priority).toUpperCase() : 'P2',
    created: data.created && !Number.isNaN(Date.parse(data.created)) ? data.created : stampFromId(id),
    title: heading ? heading[1].trim() : id,
    body: heading ? body.slice(body.indexOf(heading[0]) + heading[0].length).trim() : body.trim(),
    answer: answers.length ? answers.at(-1)[1].trim() : null,
  };
}

const goalOrder = (a, b) => a.priority - b.priority || a.id.localeCompare(b.id, 'en', { numeric: true });

/** First goal (priority, id) with open tasks; no tasks at all → first goal; all done → last goal. */
export function pickCurrentGoal(goals) {
  if (!goals.length) return null;
  const sorted = [...goals].sort(goalOrder);
  const open = sorted.find((g) => g.total > g.done);
  if (open) return open;
  if (sorted.every((g) => g.total === 0)) return sorted[0];
  return sorted.at(-1);
}

/**
 * Create a reader for one project root. `read()` returns
 * `{ state, problems }`; problems: [{ file, reason, transient }].
 */
export function createStateReader(root, { supported = 'unknown' } = {}) {
  const cache = new Map(); // path -> { key, value }
  const p = projectPaths(root);

  function cached(file, parse) {
    const st = statSync(file);
    const key = `${st.mtimeMs}:${st.size}`;
    const hit = cache.get(file);
    if (hit && hit.key === key) return hit.value;
    const value = parse(readFileSync(file, 'utf8'));
    cache.set(file, { key, value });
    return value;
  }

  function read({ sessions = [], ownerLines = [], now = new Date() } = {}) {
    const problems = [];
    const seen = new Set();
    const attempt = (file, parse, fallback) => {
      seen.add(file);
      try {
        return cached(file, parse);
      } catch (err) {
        if (err.code === 'ENOENT') return fallback; // vanished between readdir and read
        // A half-written file looks broken for a moment: keep its last good parse.
        const previous = cache.get(file);
        problems.push({ file, reason: err.message, transient: TRANSIENT.has(err.code) || Boolean(previous) });
        return previous ? previous.value : fallback;
      }
    };
    const listMd = (dir) => {
      try {
        return readdirSync(dir, { withFileTypes: true })
          .filter((e) => e.isFile() && e.name.endsWith('.md') && !e.name.startsWith('.') && !e.name.startsWith('_'))
          .map((e) => e.name)
          .sort();
      } catch (err) {
        if (err.code !== 'ENOENT') problems.push({ file: dir, reason: err.message, transient: TRANSIENT.has(err.code) });
        return [];
      }
    };

    const compatible = existsSync(join(root, 'oktober.config.json')) && existsSync(p.oktober);
    let config = {};
    try {
      config = loadConfig(root);
    } catch (err) {
      problems.push({ file: join(root, 'oktober.config.json'), reason: err.message, transient: false });
    }

    const goalsRaw = existsSync(p.goals) ? attempt(p.goals, parseGoals, []) : [];
    const decisions = existsSync(p.decisions) ? attempt(p.decisions, parseDecisions, []) : [];

    const tasks = listMd(p.tasks)
      .map((name) => attempt(join(p.tasks, name), (t) => parseTask(t, join(p.tasks, name)), null))
      .filter(Boolean)
      .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

    const messages = [];
    for (const box of BOXES) {
      const dir = p.inbox[box];
      for (const name of listMd(dir)) {
        const msg = attempt(join(dir, name), (t) => parseMessage(t, join(dir, name), { box, archived: false }), null);
        if (msg) messages.push(msg);
      }
      const doneDir = join(dir, 'done');
      for (const name of listMd(doneDir).slice(-ARCHIVE_LIMIT)) {
        const msg = attempt(join(doneDir, name), (t) => parseMessage(t, join(doneDir, name), { box, archived: true }), null);
        if (msg) messages.push(msg);
      }
    }
    for (const key of cache.keys()) if (!seen.has(key)) cache.delete(key);

    const counted = tasks.filter((t) => t.status !== 'proposed');
    const goals = goalsRaw.map((g) => {
      const own = counted.filter((t) => t.goal === g.id);
      return { ...g, done: own.filter((t) => t.status === 'done').length, total: own.length };
    });
    const currentGoal = pickCurrentGoal(goals);

    const unreadOf = (box) => messages.filter((m) => m.box === box && !m.archived);
    const approvals = unreadOf('human')
      .filter((m) => ['FREIGABE', 'FRAGE', 'INFO'].includes(m.type))
      .sort((a, b) => a.priority.localeCompare(b.priority) || String(a.created).localeCompare(String(b.created)))
      .map((m) => ({
        id: m.id,
        type: m.type,
        from: m.from === 'codex' ? 'codex' : 'claude',
        priority: m.priority,
        title: m.title,
        body: m.body,
        created: m.created,
        answer: m.answer,
      }));

    const state = {
      contract: CONTRACT_VERSION,
      updatedAt: isoLocal(now),
      error: null,
      protocol: { supported, compatible },
      project: {
        path: root,
        name: config.name || basename(root),
        slug: config.slug || basename(root),
        autonomy: config.autonomy || 'until-goal',
        hubPath: config.hub && existsSync(join(config.hub, 'oktober.config.json')) ? config.hub : null,
      },
      goals,
      currentGoal,
      tasks: tasks.map(({ log, file, ...t }) => t),
      progress: { done: counted.filter((t) => t.status === 'done').length, total: counted.length },
      approvals,
      unread: { claude: unreadOf('claude').length, codex: unreadOf('codex').length, human: unreadOf('human').length },
      decisions: decisions.slice(0, 50),
      activity: buildActivity({ tasks, messages, ownerLines, currentGoal }),
      sessions,
    };
    return { state, problems };
  }

  return { root, read };
}
