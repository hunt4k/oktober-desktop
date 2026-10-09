#!/usr/bin/env node
/**
 * Claude Code Stop hook (build step 6).
 *
 * Responsibilities:
 * - Read the hook JSON from stdin. If stop_hook_active is true, allow the stop
 *   (prevents loops).
 * - If unread BUG / QUESTION / REVIEW / OBJECTION messages exist in
 *   .oktober/inbox/to-claude/, block the stop once with a reason listing them
 *   ({"decision":"block","reason":"..."}), so Claude handles them first.
 * - Respect oktober.config.json autonomy: with stop-each-task, never block.
 *
 * - `--who codex` guards to-codex/ instead (Codex hooks); default is claude.
 *
 * Does NOT handle: surfacing messages on prompts (prompt-inbox.mjs).
 */
import { dirname, resolve } from 'node:path';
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

/** Returns the hook response object, or null to allow the stop. */
export async function decide(input, root = hookRoot(), who = 'claude') {
  if (input.stop_hook_active === true) return null;
  const { loadConfig } = await import('../lib/config.mjs');
  if (loadConfig(root).autonomy === 'stop-each-task') return null;
  const { list } = await import('../lib/bus.mjs');
  const open = list(who, { root }).filter((m) => BLOCKING_TYPES.includes(m.type));
  if (!open.length) return null;
  const items = open.slice(0, 5).map((m) => `${m.type} ${m.title} (${m.priority}, ${m.id})`);
  return {
    decision: 'block',
    reason:
      `[Oktober] Noch ${open.length} offene Nachricht(en) von ${who === 'codex' ? 'Claude' : 'Codex'}, die eine Antwort brauchen: ${items.join('; ')}` +
      `${open.length > 5 ? '; ...' : ''}. Erst bearbeiten (inbox ${who}), beantworten, nach done/ verschieben, dann weiter.`,
  };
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
