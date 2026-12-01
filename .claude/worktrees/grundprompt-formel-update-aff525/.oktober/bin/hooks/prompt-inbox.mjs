#!/usr/bin/env node
/**
 * Claude Code UserPromptSubmit hook (build step 6).
 *
 * Responsibilities:
 * - Count unread messages in .oktober/inbox/to-claude/ and print one short
 *   line plus up to 5 titles to stdout, e.g.
 *   "[Oktober] 2 ungelesen von Codex: BUG Login-Absturz (P1), QUESTION Farben"
 *   so Claude Code adds it to the context of the next prompt.
 * - Print nothing when the inbox is empty. Never fail the prompt: catch all
 *   errors, exit 0.
 *
 * - `--who codex` reads to-codex/ instead (Codex hooks, .codex/hooks.json);
 *   default is claude.
 *
 * Does NOT handle: blocking the stop (stop-guard.mjs).
 */
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const MAX_TITLES = 5;

/** The project this hook belongs to: <root>/.oktober/bin/hooks -> <root>. */
export const hookRoot = () => resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const SENDER = { claude: 'Codex', codex: 'Claude' };

/** `--who claude|codex` from argv; anything else falls back to claude. */
export function whoFromArgs(argv = process.argv.slice(2)) {
  const i = argv.indexOf('--who');
  const v = i >= 0 ? argv[i + 1] : (argv.find((a) => a.startsWith('--who=')) || '').slice(6);
  return v === 'codex' ? 'codex' : 'claude';
}

export async function summary(root = hookRoot(), who = 'claude') {
  const { list } = await import('../lib/bus.mjs');
  const msgs = list(who, { root });
  if (!msgs.length) return '';
  const shown = msgs.slice(0, MAX_TITLES).map((m) => `${m.from === 'human' ? 'vom Owner: ' : ''}${m.type} ${m.title} (${m.priority})`);
  const more = msgs.length > MAX_TITLES ? `, +${msgs.length - MAX_TITLES} weitere` : '';
  return `[Oktober] ${msgs.length} ungelesen von ${SENDER[who]}: ${shown.join(', ')}${more}. Inbox: node .oktober/bin/oktober.mjs inbox ${who}`;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const { resetStops } = await import('./stop-guard.mjs');
    resetStops(hookRoot(), whoFromArgs()); // the owner spoke: a fresh run of auto-continues
    if (whoFromArgs() === 'claude') await (await import('./notify-owner.mjs')).clearNotes(hookRoot());
  } catch {}
  try {
    const line = await summary(hookRoot(), whoFromArgs());
    if (line) process.stdout.write(line + '\n');
  } catch {
    // never block the prompt
  }
  process.exitCode = 0;
}
