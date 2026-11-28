/**
 * Owner answers to `to-human/` messages: the app appends `Antwort: <text>`,
 * the path OKTOBER.md §5 already defines for the owner. The agent that picks
 * it up records the decision and archives the file; the app writes nothing
 * else into `.oktober/`.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paths as projectPaths } from '../vendor/oktober-lib/config.mjs';
import { parseMessage } from './state.mjs';

const ID_RE = /^\d{8}-\d{6}-[a-z]+-[A-Z]+-[a-z0-9-]+$/;
const MAX_ANSWER = 2000;

/** Validate and append. Returns the updated Approval (contract shape). */
export function answerApproval(root, id, text) {
  const clean = String(text ?? '').replace(/\s*\r?\n\s*/g, ' ').trim();
  if (!clean) throw new Error('Die Antwort ist leer.');
  if (clean.length > MAX_ANSWER) throw new Error(`Die Antwort ist zu lang (höchstens ${MAX_ANSWER} Zeichen).`);
  if (typeof id !== 'string' || !ID_RE.test(id)) throw new Error('Diese Freigabe gibt es nicht.');

  const box = projectPaths(root).inbox.human;
  const file = join(box, `${id}.md`);
  if (!existsSync(file)) {
    if (existsSync(join(box, 'done', `${id}.md`))) throw new Error('Diese Freigabe wurde inzwischen erledigt und archiviert.');
    throw new Error('Diese Freigabe gibt es nicht.');
  }
  const before = readFileSync(file, 'utf8');
  const msg = parseMessage(before, file, { box: 'human', archived: false });
  if (msg.answer) throw new Error('Diese Freigabe ist schon beantwortet.');

  const sep = before.endsWith('\n') ? '\n' : '\n\n';
  appendFileSync(file, `${sep}Antwort: ${clean}\n`);
  return {
    id: msg.id,
    type: msg.type,
    from: msg.from === 'codex' ? 'codex' : 'claude',
    priority: msg.priority,
    title: msg.title,
    body: msg.body,
    created: msg.created,
    answer: clean,
  };
}
