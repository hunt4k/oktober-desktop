/**
 * Task files as data for the agent loop.
 *
 * Responsibilities:
 * - listTasks(paths): parse .oktober/tasks/*.md (skip `_` and `.` files);
 *   keep only valid tasks (T-nnn id, claude|codex owner, known status).
 * - openWork(tasks, who): what still needs this agent - own `doing`, own
 *   `todo` whose depends_on are all done, and for Claude every Codex task in
 *   `review` (Claude accepts it).
 * - runVerify(task, root): run the task's `verify:` command from the project
 *   root and report ok / exit code / the last output lines.
 *
 * Does NOT handle: changing task status (each owner edits its task file),
 * rendering the board (board.mjs), deciding to block a stop (stop-guard.mjs).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontMatter } from './frontmatter.mjs';

export const STATUSES = ['proposed', 'todo', 'doing', 'review', 'done', 'blocked'];
const OWNERS = ['claude', 'codex'];

export function listTasks(paths) {
  if (!existsSync(paths.tasks)) return [];
  const tasks = [];
  for (const entry of readdirSync(paths.tasks, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md') || /^[_.]/.test(entry.name)) continue;
    const file = join(paths.tasks, entry.name);
    let data;
    try {
      ({ data } = parseFrontMatter(readFileSync(file, 'utf8')));
    } catch {
      continue; // half-written file: the next poll sees it complete
    }
    if (!/^T-\d{3,}$/.test(String(data.id)) || !OWNERS.includes(data.owner) || !STATUSES.includes(data.status)) continue;
    const deps = Array.isArray(data.depends_on) ? data.depends_on : data.depends_on ? [data.depends_on] : [];
    tasks.push({ ...data, depends_on: deps, verify: typeof data.verify === 'string' ? data.verify.trim() : '', file });
  }
  return tasks.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

/** Open work for `who`, most urgent first: doing, ready todo, reviews to accept. */
export function openWork(tasks, who) {
  const done = new Set(tasks.filter((t) => t.status === 'done').map((t) => t.id));
  const ready = (t) => t.depends_on.every((d) => done.has(d));
  const byPriority = (a, b) => String(a.priority || 'P2').localeCompare(String(b.priority || 'P2'));
  const mine = tasks.filter((t) => t.owner === who);
  return [
    ...mine.filter((t) => t.status === 'doing').map((t) => ({ task: t, why: 'doing' })),
    ...mine.filter((t) => t.status === 'todo' && ready(t)).sort(byPriority).map((t) => ({ task: t, why: 'ready' })),
    ...(who === 'claude' ? tasks.filter((t) => t.owner === 'codex' && t.status === 'review').map((t) => ({ task: t, why: 'accept' })) : []),
  ];
}

/**
 * Run `task.verify` in a shell from the project root. The command comes from
 * a task file Claude wrote in this project, so it is trusted like a script in
 * the repo. Returns { ok, code, output } (output: last 8 lines).
 */
export function runVerify(task, root, { timeoutMs = 90_000, run = spawnSync } = {}) {
  if (!task.verify) return { ok: true, code: 0, output: '' };
  const r = run(task.verify, { cwd: root, shell: true, encoding: 'utf8', timeout: timeoutMs, windowsHide: true });
  const output = `${r.stdout || ''}${r.stderr || ''}`.trimEnd().split(/\r?\n/).slice(-8).join('\n');
  if (r.error) return { ok: false, code: null, output: r.error.code === 'ETIMEDOUT' ? `Zeitlimit ${Math.round(timeoutMs / 1000)} s überschritten` : r.error.message };
  return { ok: r.status === 0, code: r.status, output };
}
