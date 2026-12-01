#!/usr/bin/env node
/**
 * Claude Code Stop hook (build step 6).
 *
 * Responsibilities:
 * - Read the hook JSON from stdin. Block the stop ({"decision":"block",
 *   "reason":"..."}) while the agent still has something to do:
 *   - unread BUG / QUESTION / REVIEW / OBJECTION messages in its inbox;
 *   - own tasks in `review` whose `verify:` command fails;
 *   - with autonomy until-goal: open tasks (tasks.mjs openWork: own doing,
 *     own ready todo, for Claude the Codex tasks awaiting review).
 * - Limit: at most `autoContinue` (config, default 3) blocks in a row,
 *   counted in .oktober/state/stop-<who>.json. An allowed stop and every
 *   owner prompt (prompt-inbox.mjs) reset the count. This replaces the old
 *   "stop_hook_active allows" rule, which gave up after one continuation.
 * - Respect oktober.config.json autonomy: with stop-each-task, never block.
 *
 * - `--who codex` guards to-codex/ instead (Codex hooks); default is claude.
 *
 * Does NOT handle: surfacing messages on prompts (prompt-inbox.mjs).
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const BLOCKING_TYPES = ['BUG', 'QUESTION', 'REVIEW', 'OBJECTION'];

export const hookRoot = () => resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

function parseInput(text) {
  try {
    const v = JSON.parse(text || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

const counterFile = (root, who) => join(root, '.oktober', 'state', `stop-${who}.json`);

function readCount(root, who) {
  try {
    return Number(JSON.parse(readFileSync(counterFile(root, who), 'utf8')).count) || 0;
  } catch {
    return 0;
  }
}

/** Forget consecutive blocks (an allowed stop, or the owner wrote a prompt). */
export function resetStops(root, who) {
  rmSync(counterFile(root, who), { force: true });
}

const WHY = { doing: 'in Arbeit', ready: 'bereit', accept: 'wartet auf dein Review' };

/** Reasons the agent should keep working; [] when it may stop. */
export async function reasons(root, who, config) {
  const out = [];
  const { list } = await import('../lib/bus.mjs');
  const open = list(who, { root }).filter((m) => BLOCKING_TYPES.includes(m.type));
  if (open.length) {
    const items = open.slice(0, 5).map((m) => `${m.type} ${m.title} (${m.priority}, ${m.id})`);
    out.push(`Noch ${open.length} offene Nachricht(en) von ${who === 'codex' ? 'Claude' : 'Codex'}, die eine Antwort brauchen: ${items.join('; ')}${open.length > 5 ? '; ...' : ''}. Erst bearbeiten (inbox ${who}), beantworten, nach done/ verschieben.`);
  }
  const { paths } = await import('../lib/config.mjs');
  const { listTasks, openWork, runVerify } = await import('../lib/tasks.mjs');
  const tasks = listTasks(paths(root));
  for (const t of tasks.filter((x) => x.owner === who && x.status === 'review' && x.verify)) {
    const r = runVerify(t, root);
    if (!r.ok) out.push(`Prüfbefehl von ${t.id} scheitert: "${t.verify}" (Exit ${r.code ?? '-'}): ${r.output.split('\n').slice(-3).join(' | ')}. Beheben, dann erneut prüfen (oktober verify ${t.id}).`);
  }
  if (config.autonomy === 'until-goal' || (config.autonomy === 'claude-only' && who === 'claude')) {
    const work = openWork(tasks, who);
    if (work.length) {
      const items = work.slice(0, 5).map(({ task, why }) => `${task.id} ${task.title || ''} (${WHY[why]})`);
      out.push(`Offene Aufgaben: ${items.join('; ')}${work.length > 5 ? '; ...' : ''}. Nimm die erste; ist sie nicht machbar, setze sie mit Grund im Log auf blocked und melde es.`);
    }
  }
  return out;
}

/** Returns the hook response object, or null to allow the stop. */
export async function decide(input, root = hookRoot(), who = 'claude') {
  const { loadConfig } = await import('../lib/config.mjs');
  const config = loadConfig(root);
  if (config.autonomy === 'stop-each-task') return null;
  const why = await reasons(root, who, config);
  const count = readCount(root, who);
  const limit = Number.isInteger(config.autoContinue) ? config.autoContinue : 3;
  if (!why.length || count >= limit) {
    resetStops(root, who);
    return null;
  }
  mkdirSync(dirname(counterFile(root, who)), { recursive: true });
  writeFileSync(counterFile(root, who), JSON.stringify({ count: count + 1 }) + '\n');
  return { decision: 'block', reason: `[Oktober] Weiterarbeiten (${count + 1}/${limit}): ${why.join(' ')}` };
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const { whoFromArgs } = await import('./prompt-inbox.mjs');
    const out = await decide(parseInput(await readStdin()), hookRoot(), whoFromArgs());
    if (out) process.stdout.write(JSON.stringify(out) + '\n');
  } catch {
    // never trap the session because of a hook error
  }
  process.exitCode = 0;
}
