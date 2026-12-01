#!/usr/bin/env node
/**
 * Claude Code Notification hook: tell the owner when Claude waits for them.
 *
 * Responsibilities:
 * - Read the hook JSON from stdin (`message`, `notification_type`). For a
 *   permission prompt, an idle prompt or a question dialog, write one INFO
 *   from Claude into .oktober/inbox/to-human/ ("Claude wartet auf dich"), so
 *   it shows on the board under "Wartet auf dich" and in Oktober Desktop.
 * - At most one such note: skip while an unread one exists. prompt-inbox.mjs
 *   archives it as soon as the owner writes a prompt.
 * - Never fail the session: catch everything, exit 0.
 *
 * Does NOT handle: pushing to a phone or any network service (needs FREIGABE).
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WAIT_TITLE = 'Claude wartet auf dich';
const KIND = { permission_prompt: 'Freigabe im Terminal', idle_prompt: 'wartet auf deine Eingabe', elicitation_dialog: 'Frage im Terminal' };

export const hookRoot = () => resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

/** Unread wait notes Claude wrote to the owner. */
export async function openNotes(root) {
  const { list } = await import('../lib/bus.mjs');
  return list('human', { root }).filter((m) => m.from === 'claude' && m.type === 'INFO' && m.title.startsWith(WAIT_TITLE));
}

/** Write the note for this hook input; returns the message id or null. */
export async function notify(input, root = hookRoot()) {
  const kind = KIND[input.notification_type];
  if (!kind || (await openNotes(root)).length) return null;
  const { write } = await import('../lib/bus.mjs');
  const text = String(input.message || '').replace(/\s+/g, ' ').slice(0, 300);
  const body = `Claude (linke Hälfte) ${kind}.${text ? `\n\nMeldung: ${text}` : ''}\n\nBitte im Claude-Pane antworten. Diese Notiz verschwindet, sobald du dort etwas schreibst.`;
  return write('human', 'INFO', `${WAIT_TITLE}: ${kind}`, { from: 'claude', priority: input.notification_type === 'permission_prompt' ? 'P1' : 'P2', body, root }).id;
}

/** The owner wrote a prompt: archive Claude's open wait notes. */
export async function clearNotes(root = hookRoot()) {
  const { markDone } = await import('../lib/bus.mjs');
  for (const m of await openNotes(root)) markDone('human', m.id, { root });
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
    await notify(JSON.parse((await readStdin()) || '{}'));
  } catch {
    // never trap the session because of a hook error
  }
  process.exitCode = 0;
}
