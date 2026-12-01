#!/usr/bin/env node
/**
 * Oktober CLI - the one entry point for both agents and the owner.
 *
 * Usage:
 *   node .oktober/bin/oktober.mjs doctor [--project <path>]
 *   node .oktober/bin/oktober.mjs new "<Name>" [--idea "<text>"] [--dir <path>] [--no-start]
 *   node .oktober/bin/oktober.mjs start [path]
 *   node .oktober/bin/oktober.mjs msg <claude|codex|human> <TYPE> "<title>" [--task T-xxx] [--re <id>] [--priority P1|P2|P3] [--from claude|codex] [--body "<text>" | --body-file <file>]
 *   node .oktober/bin/oktober.mjs inbox <claude|codex|human>
 *   node .oktober/bin/oktober.mjs done <claude|codex|human> <message-id>
 *   node .oktober/bin/oktober.mjs wait <claude|codex> [--timeout <seconds>]
 *   node .oktober/bin/oktober.mjs board
 *   node .oktober/bin/oktober.mjs verify [T-xxx ...]
 *   node .oktober/bin/oktober.mjs sync [path|--all] [--brand]
 *
 * Exit codes: 0 ok, 1 error, 2 wait timed out, 3 not built yet.
 *
 * This file only parses argv and dispatches to ./lib/*.mjs.
 * Constraints: Node 22+, ES modules, zero npm dependencies, Windows-first,
 * paths with spaces and umlauts, polling instead of fs.watch.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const EXIT = { OK: 0, ERROR: 1, TIMEOUT: 2, NOT_BUILT: 3 };

const BOOLEAN_FLAGS = new Set(['no-start', 'brand', 'all', 'help', 'json']);

/** Split argv into positionals and flags (`--k v`, `--k=v`, boolean flags). */
export function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') flags.help = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq > 0 ? a.slice(2, eq) : a.slice(2);
      if (eq > 0) flags[key] = a.slice(eq + 1);
      else if (BOOLEAN_FLAGS.has(key)) flags[key] = true;
      else if (i + 1 < argv.length) flags[key] = argv[++i];
      else throw new UsageError(`--${key} braucht einen Wert.`);
    } else pos.push(a);
  }
  return { pos, flags };
}

class UsageError extends Error {}
class NotBuilt extends Error {}

const HELP = `Oktober CLI
  doctor [--project <pfad>]                     Werkzeuge und Projekt prüfen
  new "<Name>" [--idea "<text>"] [--dir <pfad>] [--no-start]
  start [pfad]                                  beide Agenten starten
  msg <claude|codex|human> <TYP> "<Titel>" [--task T-xxx] [--re <id>] [--priority P1|P2|P3] [--from claude|codex] [--body "<text>" | --body-file <datei>]
  inbox <claude|codex|human>                    ungelesene Nachrichten
  done <claude|codex|human> <id>                Nachricht nach done/ verschieben
  wait <claude|codex> [--timeout <s>]           warten bis eine Nachricht da ist (Exit 2 bei Timeout)
  board                                         .oktober/board.md neu erzeugen
  verify [T-xxx ...]                            verify:-Befehle der Aufgaben ausführen (ohne ID: alle in review)
  sync [pfad|--all] [--brand]                   Hub-Dateien in Projekte kopieren
Exit-Codes: 0 ok, 1 Fehler, 2 Timeout, 3 noch nicht gebaut`;

async function optional(modPath, name) {
  const mod = await import(new URL(modPath, import.meta.url));
  if (typeof mod[name] !== 'function') throw new NotBuilt(`"${name}" ist noch nicht gebaut (${modPath}).`);
  return mod[name];
}

const need = (v, what) => {
  if (v === undefined || v === '') throw new UsageError(`${what} fehlt.`);
  return v;
};

const COMMANDS = {
  async doctor({ flags }) {
    const { doctor } = await import('./lib/doctor.mjs');
    return doctor({ project: flags.project === true ? undefined : flags.project });
  },

  async msg({ pos, flags }) {
    const { write } = await import('./lib/bus.mjs');
    const [to, type, ...titleParts] = pos;
    need(to, 'Empfänger');
    need(type, 'Typ');
    const title = need(titleParts.join(' '), 'Titel');
    if (flags.body !== undefined && flags['body-file'] !== undefined) throw new UsageError('Entweder --body oder --body-file.');
    const body = flags['body-file'] !== undefined ? readFileSync(resolve(flags['body-file']), 'utf8') : flags.body;
    const { id, file } = write(to, type, title, { from: flags.from, task: flags.task, re: flags.re, priority: flags.priority, body });
    console.log(`[oktober] gesendet: ${id}`);
    console.log(file);
    return EXIT.OK;
  },

  async inbox({ pos, flags }) {
    const { list, formatLine } = await import('./lib/bus.mjs');
    const who = need(pos[0], 'Wer (claude|codex|human)');
    const msgs = list(who);
    if (flags.json) console.log(JSON.stringify(msgs.map(({ body, ...m }) => m), null, 2));
    else if (!msgs.length) console.log(`[oktober] to-${who}: keine ungelesenen Nachrichten`);
    else {
      console.log(`[oktober] to-${who}: ${msgs.length} ungelesen`);
      for (const m of msgs) console.log(`  ${formatLine(m)}`);
    }
    return EXIT.OK;
  },

  async done({ pos }) {
    const { markDone } = await import('./lib/bus.mjs');
    const who = need(pos[0], 'Wer (claude|codex|human)');
    const ids = pos.slice(1);
    need(ids[0], 'Nachrichten-ID');
    for (const id of ids) console.log(`[oktober] erledigt: ${markDone(who, id)}`);
    return EXIT.OK;
  },

  async wait({ pos, flags }) {
    const { wait, formatLine } = await import('./lib/bus.mjs');
    const who = need(pos[0], 'Wer (claude|codex)');
    if (flags.timeout !== undefined && !(Number(flags.timeout) >= 0)) throw new UsageError('--timeout muss eine Zahl (Sekunden) sein.');
    const msgs = await wait(who, { timeout: flags.timeout });
    if (!msgs) {
      console.log(`[oktober] to-${who}: Timeout, keine neue Nachricht. Schleife fortsetzen.`);
      return EXIT.TIMEOUT;
    }
    console.log(`[oktober] to-${who}: ${msgs.length} ungelesen`);
    for (const m of msgs) console.log(`  ${formatLine(m)}`);
    return EXIT.OK;
  },

  async board() {
    const renderBoard = await optional('./lib/board.mjs', 'renderBoard');
    const { context } = await import('./lib/config.mjs');
    const ctx = context();
    const out = await renderBoard(ctx.paths, ctx.config);
    console.log(`[oktober] Board aktualisiert: ${typeof out === 'string' ? out : ctx.paths.board}`);
    return EXIT.OK;
  },

  async verify({ pos }) {
    const { context } = await import('./lib/config.mjs');
    const { listTasks, runVerify } = await import('./lib/tasks.mjs');
    const ctx = context();
    const all = listTasks(ctx.paths);
    const picked = pos.length ? pos.map((id) => all.find((t) => t.id === id) || { id, missing: true }) : all.filter((t) => t.status === 'review' && t.verify);
    if (!picked.length) {
      console.log('[oktober] Keine Aufgabe in review mit verify:-Befehl.');
      return EXIT.OK;
    }
    let failed = 0;
    for (const t of picked) {
      if (t.missing) throw new UsageError(`Aufgabe ${t.id} nicht gefunden.`);
      if (!t.verify) {
        console.log(`[oktober] ${t.id}: kein verify:-Befehl`);
        continue;
      }
      const r = runVerify(t, ctx.root);
      if (!r.ok) failed++;
      console.log(`[oktober] ${t.id}: ${r.ok ? 'PASS' : `FAIL (Exit ${r.code ?? '-'})`}  ${t.verify}`);
      if (!r.ok && r.output) console.log(r.output.replace(/^/gm, '    '));
    }
    return failed ? EXIT.ERROR : EXIT.OK;
  },

  async new({ pos, flags }) {
    const cmd = await optional('./lib/scaffold.mjs', 'newCommand');
    return cmd({ name: pos.join(' '), idea: flags.idea, dir: flags.dir, noStart: Boolean(flags['no-start']) });
  },

  async sync({ pos, flags }) {
    const cmd = await optional('./lib/scaffold.mjs', 'syncCommand');
    return cmd({ target: pos[0], all: Boolean(flags.all), brand: Boolean(flags.brand) });
  },

  async start({ pos }) {
    const start = await optional('./lib/launch.mjs', 'start');
    return start(pos[0] ? resolve(pos[0]) : undefined);
  },
};

export async function main(argv = process.argv.slice(2)) {
  try {
    const [cmd, ...rest] = argv;
    if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
      console.log(HELP);
      return cmd ? EXIT.OK : EXIT.ERROR;
    }
    const run = COMMANDS[cmd];
    if (!run) throw new UsageError(`Unbekannter Befehl "${cmd}".`);
    const args = parseArgs(rest);
    if (args.flags.help) {
      console.log(HELP);
      return EXIT.OK;
    }
    return (await run(args)) ?? EXIT.OK;
  } catch (err) {
    if (err instanceof NotBuilt) {
      console.error(`[oktober] ${err.message} Inbox bis dahin von Hand prüfen.`);
      return EXIT.NOT_BUILT;
    }
    console.error(`[oktober] Fehler: ${err.message}`);
    if (err instanceof UsageError) console.error(`\n${HELP}`);
    if (process.env.OKTOBER_DEBUG) console.error(err.stack);
    return EXIT.ERROR;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  process.exitCode = await main();
}
