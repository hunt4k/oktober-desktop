/**
 * Main-process controller: one open project, its watcher, both agent
 * sessions, owner lines and settings. ipc.mjs maps `window.oktober` calls
 * onto these methods; events go out through `emit(channel, ...args)`.
 *
 * No Electron import here, so the whole flow is testable with a fake PTY.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AGENTS, buildLaunch } from '../core/agents.mjs';
import { answerApproval } from '../core/approvals.mjs';
import { checkTools, createProject, isProject, listProjects, summarize } from '../core/projects.mjs';
import { SessionManager } from '../core/sessions.mjs';
import { createSettingsStore } from '../core/settings.mjs';
import { watchProject } from '../core/watch.mjs';
import { isoLocal } from '../vendor/oktober-lib/bus.mjs';

const OWNER_LINES_MAX = 200;
const FILE_MAX = 1_000_000;
const ENTER_DELAY_MS = 80;
export const PROJECT_FILES = {
  brief: 'PROJECT-BRIEF.md',
  masterPrompt: 'MASTER-PROMPT.md',
  goals: join('.oktober', 'goals.md'),
  decisions: join('.oktober', 'decisions.md'),
  board: join('.oktober', 'board.md'),
  idea: 'IDEE.md',
};

function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, file);
}

export function createController({ userDataDir, spawn, emit = () => {}, env = process.env, now = () => new Date(), supported = 'unknown', find }) {
  mkdirSync(join(userDataDir, 'projects'), { recursive: true });
  const settings = createSettingsStore(userDataDir, { env });
  const sessions = new SessionManager({ spawn, now });
  const openedFile = join(userDataDir, 'opened.json');
  let opened = readJson(openedFile, {});
  let current = null; // { root, watcher, ownerLines, linesFile, state }
  let seq = 0;

  sessions.on('data', (agent, chunk, cursor) => emit('sessions:data', agent, chunk, cursor));
  sessions.on('status', (s) => {
    emit('sessions:status', s);
    current?.watcher.refresh();
  });

  const extras = () => ({ sessions: sessions.list(), ownerLines: current?.ownerLines ?? [] });
  const needProject = () => {
    if (!current) throw new Error('Es ist kein Projekt geöffnet.');
    return current;
  };

  function launchFor(agent) {
    return buildLaunch(agent, { root: needProject().root, settings: settings.get(), env, ...(find ? { find } : {}) });
  }

  async function openProject(path) {
    const root = resolve(String(path || ''));
    if (!isProject(root)) throw new Error('Dieser Ordner ist kein Oktober-Projekt.');
    await sessions.stopAll();
    if (current) {
      current.watcher.stop();
      current = null;
    }
    sessions.reset();

    const linesFile = join(userDataDir, 'projects', `${createHash('sha1').update(root.toLowerCase()).digest('hex')}.json`);
    const project = { root, linesFile, ownerLines: readJson(linesFile, []), state: null, watcher: null };
    current = project;
    project.watcher = watchProject(root, {
      supported,
      extras,
      onState: (state) => {
        project.state = state;
        if (current === project) emit('projects:state', state);
      },
    });

    opened = { ...opened, [root]: isoLocal(now()) };
    writeJson(openedFile, opened);
    settings.touchRecent(root);

    if (settings.get().autoStartAgents) {
      for (const agent of AGENTS) sessions.start(launchFor(agent));
    }
    project.watcher.refresh();
    return project.state;
  }

  async function send({ to, text } = {}) {
    const p = needProject();
    const body = String(text ?? '').replace(/\r\n?/g, '\n').trim();
    if (!body) throw new Error('Die Nachricht ist leer.');
    if (body.length > 20_000) throw new Error('Die Nachricht ist zu lang.');
    const targets = to === 'both' ? AGENTS : AGENTS.includes(to) ? [to] : null;
    if (!targets) throw new Error(`Unbekannter Empfänger „${to}“.`);

    const results = await Promise.all(targets.map(async (agent) => {
      let error = null;
      try {
        // Bracketed paste keeps a multi-line text as one prompt. Enter goes
        // separately and a moment later, so the TUI does not read it as part
        // of the paste.
        sessions.write(agent, body.includes('\n') ? `\x1b[200~${body}\x1b[201~` : body);
        await new Promise((r) => setTimeout(r, ENTER_DELAY_MS));
        sessions.write(agent, '\r');
      } catch (err) {
        error = err.message;
      }
      p.ownerLines.push({ id: `${Date.now()}-${++seq}`, at: isoLocal(now()), agent, text: body, delivery: error ? 'failed' : 'written', ...(error ? { error } : {}) });
      return { agent, ok: !error, error };
    }));
    p.ownerLines = p.ownerLines.slice(-OWNER_LINES_MAX);
    writeJson(p.linesFile, p.ownerLines);
    p.watcher.refresh();
    return { results };
  }

  function readProjectFile(name) {
    const p = needProject();
    const rel = PROJECT_FILES[name];
    if (!rel) throw new Error(`Unbekannte Datei „${name}“.`);
    const file = join(p.root, rel);
    if (!existsSync(file)) throw new Error('Diese Datei gibt es in diesem Projekt noch nicht.');
    if (statSync(file).size > FILE_MAX) throw new Error('Die Datei ist zu groß für die Vorschau.');
    return { name, path: file, text: readFileSync(file, 'utf8') };
  }

  return {
    settings,
    sessions,
    current: () => current?.state ?? null,
    currentRoot: () => current?.root ?? null,
    openProject,
    listProjects: () => listProjects({ ...settings.get(), opened }),
    createProject: (input) => createProject(input ?? {}, settings.get()),
    toolsCheck: () => checkTools({ hubPath: settings.get().hubPath, env, ...(find ? { find } : {}) }),
    startAgent: (agent) => sessions.start(launchFor(agent)),
    stopAgent: (agent) => sessions.stop(agent),
    restartAgent: (agent) => sessions.restart(launchFor(agent)),
    send,
    answerApproval(id, text) {
      const p = needProject();
      const result = answerApproval(p.root, id, text);
      p.watcher.refresh();
      return result;
    },
    readProjectFile,
    projectFilePath: (name) => (name ? readProjectFile(name).path : needProject().root),
    summarize,
    async shutdown() {
      await sessions.stopAll();
      current?.watcher.stop();
      sessions.dispose();
    },
  };
}
