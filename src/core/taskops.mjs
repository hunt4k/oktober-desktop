/**
 * The owner's two writes to task work (D-027, hub D-028):
 *
 * - setTaskStatus(root, id, status): change `status:` in one task file of the
 *   open project and log it ("- <time> owner: Status a → b (Oktober Desktop)").
 *   Only the status line changes; the rest of the file stays byte for byte.
 * - dispatchReady(root): per agent, hand the next ready task (status todo,
 *   every depends_on done, P1 first) to that agent as a TASK message from the
 *   owner (`from: human`) in its inbox. A file instead of keystrokes: the
 *   agent's `wait` loop wakes on it. Skips an agent that already works on a
 *   task (doing) or already has an unread message about that task.
 *
 * Does NOT handle: creating or deleting tasks (Claude's job), typing into
 * terminals (controller.send stays the fallback for free text).
 */
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isoLocal, list, write } from '../vendor/oktober-lib/bus.mjs';
import { paths as projectPaths } from '../vendor/oktober-lib/config.mjs';
import { parseTask, TASK_STATUSES } from './state.mjs';

const ID_RE = /^T-\d{3,}$/;
const AGENTS = ['claude', 'codex'];
const PRIO = { P1: 1, P2: 2, P3: 3 };

function readTasks(root) {
  const dir = projectPaths(root).tasks;
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.md') || /^[_.]/.test(name)) continue;
    const file = join(dir, name);
    try {
      out.push({ ...parseTask(readFileSync(file, 'utf8'), file), text: readFileSync(file, 'utf8') });
    } catch {
      // half-written or foreign file: not a task
    }
  }
  return out;
}

/** "2026-12-01 10:42" in local time, the log format of OKTOBER.md §6. */
const logStamp = (d) => isoLocal(d).slice(0, 16).replace('T', ' ');

export function setTaskStatus(root, id, status, { now = new Date() } = {}) {
  if (typeof id !== 'string' || !ID_RE.test(id)) throw new Error('Diese Aufgabe gibt es nicht.');
  if (!TASK_STATUSES.includes(status)) throw new Error(`Unbekannter Status „${status}“.`);
  const task = readTasks(root).find((t) => t.id === id);
  if (!task) throw new Error(`Aufgabe ${id} gibt es in diesem Projekt nicht.`);
  if (task.status === status) return parseTask(task.text, task.file);

  const eol = task.text.includes('\r\n') ? '\r\n' : '\n';
  const fmEnd = task.text.indexOf(`${eol}---`, 3);
  if (!task.text.startsWith('---') || fmEnd < 0) throw new Error(`${id} hat kein lesbares Front Matter.`);
  const head = task.text.slice(0, fmEnd);
  const statusLine = /^status:[^\r\n]*$/m;
  const newHead = statusLine.test(head) ? head.replace(statusLine, `status: ${status}`) : `${head}${eol}status: ${status}`;
  let text = newHead + task.text.slice(fmEnd);
  if (!/^## Log\s*$/m.test(text)) text = `${text.replace(/\s*$/, '')}${eol}${eol}## Log${eol}`;
  text = `${text.replace(/\s*$/, '')}${eol}- ${logStamp(now)} owner: Status ${task.status} → ${status} (Oktober Desktop)${eol}`;

  const tmp = `${task.file}.tmp-${process.pid}`;
  writeFileSync(tmp, text);
  renameSync(tmp, task.file);
  return parseTask(text, task.file);
}

export function dispatchReady(root, { now = new Date() } = {}) {
  const tasks = readTasks(root);
  const done = new Set(tasks.filter((t) => t.status === 'done').map((t) => t.id));
  const sent = [];
  const skipped = [];
  for (const agent of AGENTS) {
    const mine = tasks.filter((t) => t.owner === agent);
    const busy = mine.find((t) => t.status === 'doing');
    if (busy) {
      skipped.push({ agent, reason: `arbeitet an ${busy.id}` });
      continue;
    }
    const pending = new Set(list(agent, { root }).map((m) => m.task).filter(Boolean));
    const next = mine
      .filter((t) => t.status === 'todo' && t.dependsOn.every((d) => done.has(d)) && !pending.has(t.id))
      .sort((a, b) => (PRIO[a.priority] || 9) - (PRIO[b.priority] || 9) || a.id.localeCompare(b.id, 'en', { numeric: true }))[0];
    if (!next) {
      skipped.push({ agent, reason: mine.some((t) => t.status === 'todo' && pending.has(t.id)) ? 'hat schon eine Nachricht dazu' : 'keine bereite Aufgabe' });
      continue;
    }
    const finish = agent === 'codex'
      ? `prüfe mit \`node .oktober/bin/oktober.mjs verify ${next.id}\`, dann status review und DONE an Claude`
      : `prüfe mit \`node .oktober/bin/oktober.mjs verify ${next.id}\`, dann status done`;
    const body = `Vom Owner über Oktober Desktop verteilt. Lies \`.oktober/tasks/${next.file.split(/[\\/]/).pop()}\`, setze status doing, arbeite sie ab, ${finish}.`;
    const { id } = write(agent, 'TASK', `Aufgabe ${next.id} ist bereit: ${next.title}`, { from: 'human', task: next.id, priority: next.priority, body, root, now });
    sent.push({ agent, task: next.id, message: id });
  }
  return { sent, skipped };
}
