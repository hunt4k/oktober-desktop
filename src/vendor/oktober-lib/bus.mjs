/**
 * Message bus: file-based messages between Claude, Codex and the owner.
 * Format and types are specified in OKTOBER.md section 5 - follow it exactly.
 *
 * Responsibilities:
 * - write(to, type, title, opts): create YYYYMMDD-HHMMSS-<from>-<TYPE>-<slug>.md
 *   in .oktober/inbox/to-<to>/ with front matter; never overwrite (add -2, -3).
 *   Sender is inferred: messages to claude come from codex and vice versa;
 *   --from is required only for messages to human. `from: human` (the owner,
 *   e.g. Oktober Desktop's dispatcher) may send an agent TASK or STATUS.
 * - list(who): unread messages (files directly in the inbox, not in done/),
 *   sorted P1 first, then oldest first; parse front matter without deps.
 * - markDone(who, id): move the file into done/.
 * - wait(who, timeoutSeconds): poll every config.wait.pollSeconds; resolve on
 *   the first unread message (print a short list) or time out (exit code 2).
 * - Slugs: ASCII, lowercase, dashes; transliterate umlauts (ae, oe, ue, ss).
 *
 * Does NOT handle: task files or the board (board.mjs).
 * Tested by Codex in tests/bus.test.mjs.
 *
 * API (every function takes `{ root }` = project folder; default: found from cwd):
 *   write(to, type, title, { from, task, re, priority, body, root, now }) -> { id, file }
 *   list(who, { root }) -> Message[]   (Message: id, file, from, to, type, task, re, priority, created, title, body)
 *   markDone(who, id, { root }) -> destination path   (id: file name with or without .md, or a unique prefix)
 *   wait(who, { timeout, poll, root, signal }) -> Message[] (non-empty) or null on timeout
 *   slugify(text) -> string
 */
import { existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { AGENTS, findRoot, loadConfig, paths } from './config.mjs';
import { parseFrontMatter, serializeFrontMatter } from './frontmatter.mjs';

export const AGENT_TYPES = ['HELLO', 'TASK', 'QUESTION', 'ANSWER', 'REVIEW', 'PROPOSAL', 'DONE', 'BUG', 'OBJECTION', 'DECISION', 'STATUS'];
export const HUMAN_TYPES = ['FREIGABE', 'FRAGE', 'INFO'];
export const PRIORITIES = ['P1', 'P2', 'P3'];
/** Types the owner may send to an agent (`from: human`). */
export const OWNER_TYPES = ['TASK', 'STATUS'];
const SENDER = { claude: 'codex', codex: 'claude' };

function rootOf(opts = {}) {
  const root = opts.root || findRoot();
  if (!root) throw new Error('Kein Oktober-Projekt gefunden (oktober.config.json fehlt).');
  return root;
}

function inboxDir(who, root) {
  if (!AGENTS.includes(who)) throw new Error(`Unbekannter Empfänger "${who}" (erlaubt: ${AGENTS.join(', ')}).`);
  return paths(root).inbox[who];
}

const TRANSLIT = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'ae', Ö: 'oe', Ü: 'ue', ß: 'ss' };

export function slugify(text, max = 40) {
  const s = String(text)
    .replace(/[äöüÄÖÜß]/g, (c) => TRANSLIT[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (s.slice(0, max).replace(/-+$/, '') || 'nachricht');
}

const pad = (n, w = 2) => String(n).padStart(w, '0');

export function stamp(d = new Date()) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

/** Local ISO time with offset, e.g. 2026-10-06T14:32:00+02:00 */
export function isoLocal(d = new Date()) {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const a = Math.abs(off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

/** Create a file that must not exist yet; returns false if it does. */
function createExclusive(file, content) {
  const tmp = join(file, '..', `.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  writeFileSync(tmp, content);
  try {
    linkSync(tmp, file); // atomic, fails if the target exists; readers never see a half-written file
    return true;
  } catch (err) {
    if (err.code === 'EEXIST') return false;
    // File systems without hard links: fall back to an exclusive write.
    try {
      writeFileSync(file, content, { flag: 'wx' });
      return true;
    } catch (e) {
      if (e.code === 'EEXIST') return false;
      throw e;
    }
  } finally {
    try {
      unlinkSync(tmp);
    } catch {}
  }
}

export function write(to, type, title, opts = {}) {
  const root = rootOf(opts);
  const dir = inboxDir(to, root);
  const TYPE = String(type || '').toUpperCase();
  const allowed = to === 'human' ? HUMAN_TYPES : AGENT_TYPES;
  if (!allowed.includes(TYPE)) throw new Error(`Typ "${type}" ist an ${to} nicht erlaubt (erlaubt: ${allowed.join(', ')}).`);
  if (!title || !String(title).trim()) throw new Error('Titel fehlt.');
  const from = opts.from || SENDER[to];
  if (!from) throw new Error('Nachrichten an human brauchen --from claude|codex.');
  if (from === 'human') {
    // The owner (Oktober Desktop's dispatcher) may hand an agent a TASK or a STATUS (D-028).
    if (to === 'human' || !OWNER_TYPES.includes(TYPE)) throw new Error(`Der Owner schreibt Agenten nur ${OWNER_TYPES.join(' oder ')}.`);
  } else if (!['claude', 'codex'].includes(from) || from === to) throw new Error(`Ungültiger Absender "${from}".`);
  const priority = opts.priority ? String(opts.priority).toUpperCase() : 'P2';
  if (!PRIORITIES.includes(priority)) throw new Error(`Priorität "${opts.priority}" ungültig (P1, P2, P3).`);
  if (opts.task && !/^T-\d{3,}$/.test(opts.task)) throw new Error(`Task-ID "${opts.task}" ungültig (Format T-001).`);

  const now = opts.now || new Date();
  const fm = serializeFrontMatter({ from, to, type: TYPE, task: opts.task, re: opts.re, priority, created: isoLocal(now) });
  const body = String(opts.body || '').replace(/\r\n?/g, '\n').trim();
  const content = `${fm}# ${String(title).trim()}\n${body ? `\n${body}\n` : ''}`;

  mkdirSync(dir, { recursive: true });
  const base = `${stamp(now)}-${from}-${TYPE}-${slugify(title)}`;
  for (let n = 1; n < 1000; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    const file = join(dir, `${id}.md`);
    if (existsSync(join(dir, 'done', `${id}.md`))) continue; // IDs stay unique across the archive
    if (createExclusive(file, content)) return { id, file };
  }
  throw new Error('Konnte keinen freien Dateinamen finden.');
}

function readMessage(dir, name) {
  const file = join(dir, name);
  const { data, body } = parseFrontMatter(readFileSync(file, 'utf8'));
  const id = name.replace(/\.md$/, '');
  const heading = /^#\s+(.+)$/m.exec(body);
  return {
    id,
    file,
    from: data.from || '',
    to: data.to || '',
    type: (data.type || '').toUpperCase(),
    task: data.task || '',
    re: data.re || '',
    priority: PRIORITIES.includes(String(data.priority).toUpperCase()) ? String(data.priority).toUpperCase() : 'P2',
    created: data.created || '',
    title: heading ? heading[1].trim() : id,
    body,
  };
}

/** Unread messages: P1 first, then oldest first (file names start with a timestamp). */
export function list(who, opts = {}) {
  const dir = inboxDir(who, rootOf(opts));
  if (!existsSync(dir)) return [];
  const msgs = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isFile() || !ent.name.endsWith('.md') || ent.name.startsWith('.')) continue;
    try {
      msgs.push(readMessage(dir, ent.name));
    } catch {
      // vanished between readdir and read (moved to done/ by the receiver)
    }
  }
  const time = (m) => (m.created && !Number.isNaN(Date.parse(m.created)) ? Date.parse(m.created) : 0);
  return msgs.sort((a, b) => a.priority.localeCompare(b.priority) || time(a) - time(b) || a.id.localeCompare(b.id));
}

export function markDone(who, id, opts = {}) {
  const dir = inboxDir(who, rootOf(opts));
  const want = String(id || '').replace(/\.md$/, '').trim();
  if (!want) throw new Error('Nachrichten-ID fehlt.');
  const names = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.md') && !n.startsWith('.')) : [];
  let hit = names.find((n) => n === `${want}.md`);
  if (!hit) {
    const prefixed = names.filter((n) => n.startsWith(want));
    if (prefixed.length > 1) throw new Error(`ID "${want}" ist nicht eindeutig: ${prefixed.join(', ')}`);
    hit = prefixed[0];
  }
  if (!hit) throw new Error(`Keine ungelesene Nachricht "${want}" in to-${who}/.`);
  const doneDir = join(dir, 'done');
  mkdirSync(doneDir, { recursive: true });
  const dest = join(doneDir, hit);
  moveNoReplace(join(dir, hit), dest);
  return dest;
}

/** Move a file without ever replacing an existing archive entry. */
function moveNoReplace(from, to) {
  try {
    linkSync(from, to); // atomic and fails with EEXIST if `to` exists
  } catch (err) {
    if (err.code === 'EEXIST') throw new Error(`Archiv enthält schon ${to}; nichts verschoben.`);
    // No hard links on this file system: check, then rename.
    if (existsSync(to)) throw new Error(`Archiv enthält schon ${to}; nichts verschoben.`);
    return renameWithRetry(from, to);
  }
  retry(() => unlinkSync(from));
}

function renameWithRetry(from, to) {
  return retry(() => renameSync(from, to));
}

function retry(fn) {
  for (let i = 0; ; i++) {
    try {
      return fn();
    } catch (err) {
      // OneDrive / virus scanners hold files briefly on Windows
      if (i >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(err.code)) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100 * (i + 1));
    }
  }
}

/** Poll until an unread message exists or `timeout` seconds pass. */
export async function wait(who, opts = {}) {
  const root = rootOf(opts);
  const cfg = loadConfig(root).wait;
  const timeout = Number(opts.timeout ?? cfg[`${who}TimeoutSeconds`] ?? 280);
  const poll = Math.max(0.1, Number(opts.poll ?? cfg.pollSeconds ?? 2));
  const end = Date.now() + timeout * 1000;
  for (;;) {
    const msgs = list(who, { root });
    if (msgs.length) return msgs;
    const left = end - Date.now();
    if (left <= 0 || opts.signal?.aborted) return null;
    await sleep(Math.min(poll * 1000, left), undefined, { signal: opts.signal }).catch(() => {});
  }
}

/** One line per message, used by `inbox`, `wait` and the hooks. */
export function formatLine(m) {
  return `${m.priority} ${m.type.padEnd(8)} ${m.title}${m.task ? ` [${m.task}]` : ''}  (${m.id})`;
}
