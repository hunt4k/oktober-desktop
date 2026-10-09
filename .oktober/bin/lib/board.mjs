/**
 * Board renderer - built by Codex (task grants this file), reviewed by Claude.
 *
 * Responsibilities:
 * - Read .oktober/tasks/*.md (skip files starting with "_"), parse front matter.
 * - Read unread messages in .oktober/inbox/to-human/ for "Wartet auf dich".
 * - Write .oktober/board.md in German, layout as in the skill
 *   oktober-manager section 3: Wartet auf dich, In Arbeit, Review, Todo,
 *   Blockiert, Erledigt (last 10), and open counts per agent.
 * - Flag stalls: status doing with no log entry for > 30 min.
 *
 * Does NOT handle: changing task status (agents edit their task files),
 * sending messages (bus.mjs).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { parseFrontMatter } from './frontmatter.mjs';

const STATUSES = [
  ['doing', 'In Arbeit'], ['review', 'Review'], ['todo', 'Todo'],
  ['proposed', 'Vorgeschlagen'], ['blocked', 'Blockiert'], ['done', 'Erledigt (letzte 10)'],
];
const knownStatuses = new Set(STATUSES.map(([status]) => status));
const pad = number => String(number).padStart(2, '0');
const localDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
const text = value => String(value ?? '').replace(/[\r\n]+/g, ' ').trim()
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/[\\`*_\[\]()#|]/g, '\\$&');

function markdownLink(label, file, board) {
  const url = relative(dirname(board), file).split(/[\\/]/).map(encodeURIComponent).join('/');
  return `[${text(label)}](${url})`;
}

function files(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md') && !/^[_.]/.test(entry.name))
    .map(entry => join(dir, entry.name)).sort();
}

function taskRecord(file) {
  const { data, body } = parseFrontMatter(readFileSync(file, 'utf8'));
  const log = body.split(/^## Log\s*$/m)[1] || '';
  const times = [...log.matchAll(/^-\s+(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/gm)]
    .map(match => new Date(+match[1], +match[2] - 1, +match[3], +match[4], +match[5], +(match[6] || 0)).getTime());
  const updated = times.length ? Math.max(...times) : statSync(file).mtimeMs;
  return { ...data, file, updated, hasLog: times.length > 0 };
}

/** Generate an overview without mutating tasks or consuming inbox messages. */
export async function renderBoard(paths, config = {}, { now = new Date() } = {}) {
  const tasks = [];
  const warnings = [];
  for (const file of files(paths.tasks)) {
    try {
      const task = taskRecord(file);
      if (!/^T-\d{3,}$/.test(String(task.id)) || !['claude', 'codex'].includes(task.owner) || !knownStatuses.has(task.status)) {
        warnings.push({ file, reason: 'Task-ID, Owner oder Status fehlt/ist ungültig' });
      } else tasks.push(task);
    } catch (error) {
      warnings.push({ file, reason: error.message });
    }
  }
  const lines = [`# Board — ${text(config.name || 'Oktober')} (Stand: ${localDate(now)})`, '',
    'Automatisch aus Task-Dateien und ungelesenen Owner-Nachrichten erzeugt.', '', '## Wartet auf dich', ''];
  const ownerMessages = [];
  for (const file of files(paths.inbox.human)) {
    try {
      const { data, body } = parseFrontMatter(readFileSync(file, 'utf8'));
      const title = /^#\s+(.+)$/m.exec(body)?.[1] || 'Nachricht ohne Titel';
      ownerMessages.push({ file, data, title });
    } catch (error) {
      warnings.push({ file, reason: error.message });
    }
  }
  ownerMessages.sort((a, b) => String(a.data.priority || 'P2').localeCompare(String(b.data.priority || 'P2')) || a.file.localeCompare(b.file));
  if (!ownerMessages.length) lines.push('Keine offenen Owner-Nachrichten.');
  for (const { file, data, title } of ownerMessages) {
    const date = Date.parse(data.created);
    lines.push(`- ${text(data.type || 'Nachricht')}: ${markdownLink(title, file, paths.board)}${data.task ? ` (${text(data.task)})` : ''}${Number.isFinite(date) ? ` · seit ${localDate(new Date(date))}` : ''}`);
  }
  lines.push('');
  for (const [status, heading] of STATUSES) {
    lines.push(`## ${heading}`, '', '| Task | Titel | Owner | Seit / letzter Stand |', '|---|---|---|---|');
    let selected = tasks.filter(task => task.status === status);
    if (status === 'done') selected.sort((a, b) => b.updated - a.updated || String(a.id).localeCompare(String(b.id)));
    else selected.sort((a, b) => String(a.priority || 'P2').localeCompare(String(b.priority || 'P2')) || String(a.id).localeCompare(String(b.id)));
    if (status === 'done') selected = selected.slice(0, 10);
    for (const task of selected) {
      const stalled = status === 'doing' && now.getTime() - task.updated > 30 * 60_000;
      const since = `${localDate(new Date(task.updated))}${task.hasLog ? '' : ' (Dateistand; kein Log)'}${stalled ? ' · Hinweis: > 30 min ohne Log-Aktualisierung' : ''}`;
      lines.push(`| ${markdownLink(task.id, task.file, paths.board)} | ${text(task.title)} | ${text(task.owner)} | ${since} |`);
    }
    if (!selected.length) lines.push('', 'Keine Tasks.');
    lines.push('');
  }
  const count = owner => tasks.filter(task => task.owner === owner && task.status !== 'done').length;
  lines.push(`Offen: Claude ${count('claude')} · Codex ${count('codex')}`, '',
    'Stillstand ist ein Hinweis zur Abstimmung, kein Nachweis fehlender Arbeit.', '');
  if (warnings.length) {
    lines.push('## Auffällige Dateien', '');
    for (const warning of warnings) lines.push(`- ${markdownLink(relative(paths.root || dirname(paths.board), warning.file), warning.file, paths.board)}: ${text(warning.reason)}`);
    lines.push('');
  }
  mkdirSync(dirname(paths.board), { recursive: true });
  writeFileSync(paths.board, `${lines.join('\n')}\n`, 'utf8');
  return paths.board;
}
