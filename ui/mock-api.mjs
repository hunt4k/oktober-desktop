/**
 * Mock of `window.oktober` (contract v1, src/contract.md) with the sample data
 * from brand/oktober-black-claude.mp4. Used in a plain browser, in tests and
 * with `?mock` in Electron. Written by Claude (T-002); owned by Codex after.
 *
 * Behaves like the real API: async methods, full-snapshot state events,
 * terminal data events, composer adds owner activity and echoes to the PTY.
 */

const AGENTS = ['claude', 'codex'];
const DAY = '2026-10-09';
const at = (hhmm) => `${DAY}T${hhmm}:00+02:00`;
const clone = (v) => structuredClone(v);

function sampleState() {
  const goal = {
    id: 'G-1',
    title: 'Oktober als Desktop-App',
    success: 'Eine klare Oberfläche. Zwei Agenten. Ein gemeinsamer Plan.',
    priority: 1,
    done: 8,
    total: 12,
  };
  const titles = [
    'Electron-Gerüst', 'Vertrag und Mock', 'Design-Tokens', 'Statische Oberfläche', 'Projektzustand lesen',
    'Tests für den Zustand', 'Agenten-Sitzungen', 'Terminal-Tab', 'Layout festlegen', 'Icons und Motion abstimmen',
    'Vorschau gemeinsam prüfen', 'Installer',
  ];
  const tasks = titles.map((title, i) => ({
    id: `T-${String(i + 1).padStart(3, '0')}`,
    title,
    goal: 'G-1',
    owner: i % 3 === 2 ? 'claude' : i % 2 ? 'codex' : 'claude',
    lane: 'code',
    status: i < 8 ? 'done' : i === 10 ? 'doing' : 'todo',
    priority: 'P2',
    dependsOn: [],
    updated: at('10:2' + (i % 10)),
    lastLog: null,
  }));
  return {
    contract: 1,
    updatedAt: at('10:28'),
    error: null,
    protocol: { supported: 'hub cbcba10', compatible: true },
    project: { path: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-desktop', name: 'Oktober Desktop', slug: 'oktober-desktop', autonomy: 'until-goal', hubPath: 'C:\\Users\\HFL\\Desktop\\oktober' },
    goals: [goal],
    currentGoal: goal,
    tasks,
    progress: { done: 8, total: 12 },
    approvals: [],
    unread: { claude: 0, codex: 0, human: 0 },
    decisions: [
      { id: 'D-002', date: `${DAY} 10:25`, text: 'Oberfläche rein schwarz-weiß wie das Video', reason: 'Owner-Antwort' },
      { id: 'D-001', date: `${DAY} 10:24`, text: 'Electron mit eingebetteten Terminals', reason: 'Node an Bord, bewährter Terminal-Stack' },
    ],
    activity: {
      claude: [
        { id: 'a1', at: at('10:24'), agent: 'claude', kind: 'owner', title: 'Gestalte Oktober in Schwarz. Modern, einfach und mit ruhiger Bewegung.', text: '' },
        { id: 'a2', at: at('10:24'), agent: 'claude', kind: 'said', title: 'Wir verbinden beide Agenten in einem gemeinsamen Arbeitsraum. Die Oberfläche bleibt klar und leicht bedienbar.', text: '', type: 'STATUS' },
        {
          id: 'a3', at: at('10:24'), agent: 'claude', kind: 'plan', title: 'Unser nächster Schritt', text: '',
          items: [
            { id: 'T-009', title: 'Layout festlegen', done: true, current: false },
            { id: 'T-010', title: 'Icons und Motion abstimmen', done: true, current: false },
            { id: 'T-011', title: 'Vorschau gemeinsam prüfen', done: false, current: true },
          ],
        },
        { id: 'a4', at: at('10:25'), agent: 'claude', kind: 'handoff', title: 'Auftrag an Codex übergeben', text: '', type: 'TASK', task: 'T-011' },
      ],
      codex: [
        { id: 'b1', at: at('10:25'), agent: 'codex', kind: 'incoming', title: 'Setze die schwarze Designrichtung um und zeige die Interaktionen.', text: '', type: 'TASK', task: 'T-011' },
        { id: 'b2', at: at('10:26'), agent: 'codex', kind: 'said', title: 'Ich gestalte den Arbeitsraum und prüfe Abstände, Lesbarkeit und Bewegung.', text: '', type: 'STATUS' },
        { id: 'b3', at: at('10:26'), agent: 'codex', kind: 'status', title: 'Vorschau wird vorbereitet', text: '', task: 'T-011' },
      ],
    },
    sessions: AGENTS.map((agent) => sessionFor(agent)),
  };
}

function sessionFor(agent) {
  return {
    agent,
    state: 'running',
    busy: agent === 'codex',
    pid: agent === 'claude' ? 4242 : 4243,
    startedAt: at('10:20'),
    exitCode: null,
    model: agent === 'claude' ? 'opus' : 'gpt-6.1-sol',
    effort: agent === 'claude' ? 'max' : 'ultra',
    error: null,
  };
}

/** The "Designvorschau" moment of the video (13–16 s): DONE card + 1 approval. */
function applyPreview(state) {
  state.activity.codex = state.activity.codex.filter((a) => a.kind !== 'status');
  state.activity.codex.push(
    { id: 'b4', at: at('10:28'), agent: 'codex', kind: 'review', title: 'Oktober Black', text: 'Design & Motion · Entwurf 04', type: 'DONE', task: 'T-011' },
    { id: 'b5', at: at('10:28'), agent: 'codex', kind: 'status', title: 'Layout, Icons und Motion sind abgestimmt.', text: '' },
    { id: 'b6', at: at('10:28'), agent: 'codex', kind: 'handoff', title: 'Entwurf an Claude zur Prüfung', text: '', type: 'DONE', task: 'T-011' },
  );
  state.approvals = [{
    id: '20261009-102800-codex-FREIGABE-designrichtung-pruefen',
    type: 'FREIGABE', from: 'codex', priority: 'P2',
    title: 'Designrichtung gemeinsam prüfen',
    body: 'Entwurf 04 „Oktober Black“ ist fertig. Bitte freigeben oder Änderungen nennen.',
    created: at('10:28'), answer: null,
  }];
  state.unread.human = 1;
  state.sessions.find((s) => s.agent === 'codex').busy = false;
}

const BANNER = {
  claude: '\x1b[1m✻ Claude Code\x1b[0m  ·  opus · effort max\r\n\r\n> Oktober kickoff: you are the Boss half.\r\n\r\n',
  codex: '\x1b[1m>_ Codex\x1b[0m  ·  gpt-6.1-sol · ultra\r\n\r\n› Oktober kickoff: you are the Manager half.\r\n\r\n',
};

/** Mock-only deterministic fixtures; none of these options change the IPC API. */
export function createMockApi({ previewAfterMs = 4000, now = () => new Date(), scenario = 'default' } = {}) {
  let state = sampleState();
  const scenarios = ['default', 'preview', 'long-feed', 'unsafe', 'no-project', 'empty', 'missing-tools', 'read-error', 'stopped', 'partial-send', 'unsupported-protocol', 'trust-prompt', 'early-exit'];
  if (!scenarios.includes(scenario)) throw new Error('Unbekannter Mock-Zustand.');
  if (['preview', 'unsafe'].includes(scenario)) applyPreview(state);
  if (scenario === 'unsafe') state.approvals[0].body += '\n\n<img src=x onerror=alert(1)>\n[Unsafe](javascript:alert(1))';
  let opened = scenario !== 'no-project';
  if (['trust-prompt', 'early-exit'].includes(scenario)) {
    for (const session of state.sessions) Object.assign(session, { busy: false, startedAt: now().toISOString() });
    if (scenario === 'early-exit') Object.assign(state.sessions[0], { state: 'exited', exitCode: 0, pid: null });
  }
  if (scenario === 'long-feed') for (const agent of AGENTS) state.activity[agent] = Array.from({ length: 80 }, (_, i) => ({
    id: `${agent}-history-${i}`, at: at('10:24'), agent, kind: 'said', title: `Verlauf ${i + 1}`, text: 'Ein längerer Bericht mit Umlauten: Übergabe geprüft, Ergebnis dokumentiert.',
  }));
  if (scenario === 'empty') {
    Object.assign(state, { goals: [], currentGoal: null, tasks: [], approvals: [], decisions: [],
      activity: { claude: [], codex: [] }, progress: { done: 0, total: 0 } });
  }
  if (scenario === 'read-error') state.error = 'Eine Projektdatei wird gerade geschrieben. Der letzte gültige Stand bleibt sichtbar.';
  if (scenario === 'unsupported-protocol') state.protocol.compatible = false;
  if (['stopped', 'partial-send', 'missing-tools'].includes(scenario)) {
    Object.assign(state.sessions.find(s => s.agent === 'codex'), {
      state: scenario === 'missing-tools' ? 'missing' : 'stopped', busy: false, pid: null,
      error: scenario === 'missing-tools' ? 'codex fehlt – bitte einrichten.bat ausführen.' : null,
    });
  }
  const createdProjects = [];
  let settings = {
    hubPath: 'C:\\Users\\HFL\\Desktop\\oktober',
    projectsPath: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte',
    autoStartAgents: true,
    agents: {
      claude: { model: 'opus', effort: 'max', subagentModel: 'sonnet' },
      codex: { model: 'gpt-6.1-sol', effort: 'ultra', subagentModel: '', fullAccess: true },
    },
    recent: [state.project.path, 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\probelauf'],
  };
  if (!opened) settings.recent = [];
  const projectList = [
    { path: state.project.path, name: 'Oktober Desktop', slug: 'oktober-desktop', isHub: false, lastOpened: at('10:20'), goalTitle: 'Oktober als Desktop-App' },
    { path: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\probelauf', name: 'Probelauf', slug: 'probelauf', isHub: false, lastOpened: '2026-10-07T11:40:00+02:00', goalTitle: null },
    { path: 'C:\\Users\\HFL\\Desktop\\oktober', name: 'Oktober', slug: 'oktober', isHub: true, lastOpened: null, goalTitle: null },
  ];
  const buffers = { claude: BANNER.claude, codex: BANNER.codex };
  const cursors = { claude: buffers.claude.length, codex: buffers.codex.length };
  let nextPid = 4244;
  const listeners = { state: new Set(), data: new Set(), status: new Set(), maximized: new Set() };
  let maximized = false;
  let seq = 0;

  const emit = (kind, ...args) => listeners[kind].forEach((cb) => cb(...args));
  const on = (kind) => (cb) => {
    listeners[kind].add(cb);
    return () => listeners[kind].delete(cb);
  };
  const pushState = () => {
    state.updatedAt = now().toISOString();
    emit('state', clone(state));
  };
  const output = (agent, chunk) => {
    buffers[agent] = (buffers[agent] + chunk).slice(-200_000);
    cursors[agent] += chunk.length;
    emit('data', agent, chunk, cursors[agent]);
  };
  const needAgent = (agent) => {
    if (!AGENTS.includes(agent)) throw new Error(`Unbekannter Agent „${agent}“.`);
    return state.sessions.find((s) => s.agent === agent);
  };

  if (previewAfterMs > 0 && scenario === 'default') {
    setTimeout(() => {
      applyPreview(state);
      pushState();
    }, previewAfterMs);
  }

  const api = {
    app: { info: async () => ({ version: '0.1.0-mock', platform: 'mock', contract: 1 }) },
    window: {
      minimize: async () => true,
      toggleMaximize: async () => {
        maximized = !maximized;
        emit('maximized', maximized);
        return true;
      },
      close: async () => true,
      onMaximizedChange: on('maximized'),
    },
    tools: {
      check: async () => ({
        ok: scenario !== 'missing-tools',
        tools: ['node', 'git', 'claude', 'codex', 'wt', 'ffmpeg'].map((name) => ({ name, found: !(name === 'codex' && scenario === 'missing-tools'), path: name === 'codex' && scenario === 'missing-tools' ? null : `C:\\mock\\${name}.exe`, required: ['node', 'git', 'claude', 'codex'].includes(name) })),
        einrichtenPath: 'C:\\Users\\HFL\\Desktop\\oktober\\einrichten.bat',
      }),
    },
    settings: {
      get: async () => clone(settings),
      set: async (patch) => {
        const next = { ...settings };
        for (const [key, value] of Object.entries(patch)) {
          if (!(key in settings)) throw new Error(`Unbekannte Einstellung „${key}“.`);
          if (key === 'agents') next.agents = { claude: { ...settings.agents.claude, ...value?.claude }, codex: { ...settings.agents.codex, ...value?.codex } };
          else next[key] = clone(value);
        }
        for (const key of ['hubPath', 'projectsPath']) if (next[key] !== null && (typeof next[key] !== 'string' || !/^(?:[A-Za-z]:[\\/]|\\\\)/.test(next[key]))) {
          throw new Error(`${key === 'hubPath' ? 'Oktober-Ordner' : 'Projektordner'}: bitte einen vollständigen Pfad angeben.`);
        }
        if (typeof next.autoStartAgents !== 'boolean') throw new Error('autoStartAgents muss ja oder nein sein.');
        for (const [agent, options] of Object.entries(next.agents)) {
          for (const [field, value] of Object.entries({ model: options.model, subagentModel: options.subagentModel })) {
            if ((field === 'subagentModel' && value === '') || (typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.:\[\]-]{0,79}$/.test(value))) continue;
            throw new Error(`${agent === 'claude' ? 'Claude' : 'Codex'}-Modell: „${value}“ ist kein gültiger Modellname.`);
          }
          const efforts = ['low', 'medium', 'high', 'xhigh', 'max'];
          if (agent === 'codex') efforts.push('ultra');
          if (!efforts.includes(options.effort)) throw new Error(`${agent === 'codex' ? 'Codex' : 'Claude'} kennt den Aufwand „${options.effort}“ nicht.`);
          if (agent === 'codex' && options.model === 'gpt-6-luna' && options.effort === 'ultra') throw new Error('gpt-6-luna unterstützt den Aufwand „ultra“ nicht (möglich: max).');
        }
        if (typeof next.agents.codex.fullAccess !== 'boolean') throw new Error('Codex-Vollzugriff muss ja oder nein sein.');
        if (!Array.isArray(next.recent) || next.recent.some(path => typeof path !== 'string')) throw new Error('Liste der letzten Projekte ist ungültig.');
        next.recent = [...new Set(next.recent)].slice(0, 8);
        settings = next;
        return clone(settings);
      },
    },
    projects: {
      list: async () => clone([...createdProjects, ...projectList]),
      open: async (path) => {
        const selected = (await api.projects.list()).find(project => project.path === path);
        if (!selected) throw new Error('Dieses Projekt wurde nicht gefunden.');
        opened = true;
        Object.assign(state.project, { path: selected.path, name: selected.name, slug: selected.slug });
        settings.recent = [path, ...settings.recent.filter(item => item !== path)].slice(0, 8);
        pushState();
        return clone(state);
      },
      current: async () => opened ? clone(state) : null,
      create: async ({ name, idea }) => {
        if (!name || !String(name).trim()) throw new Error('Bitte gib dem Projekt einen Namen.');
        if (!String(idea ?? '').trim()) throw new Error('Bitte beschreib die Idee in einem Satz.');
        const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug) throw new Error('Bitte verwende für den Projektnamen auch Buchstaben oder Zahlen.');
        const project = { path: `${settings.projectsPath}\\${slug}`, name: String(name).trim(), slug, isHub: false, lastOpened: null, goalTitle: null };
        if ((await api.projects.list()).some(item => item.path === project.path)) throw new Error('Dieser Projektordner existiert bereits.');
        createdProjects.unshift(project);
        return clone(project);
      },
      onState: on('state'),
    },
    sessions: {
      list: async () => clone(state.sessions),
      start: async (agent) => {
        const s = needAgent(agent);
        if (s.state === 'missing') throw new Error(s.error);
        Object.assign(s, { state: 'running', pid: nextPid++, startedAt: now().toISOString(), exitCode: null, error: null });
        buffers[agent] = BANNER[agent];
        cursors[agent] = buffers[agent].length;
        emit('status', clone(s));
        pushState();
        return clone(s);
      },
      stop: async (agent) => {
        const s = needAgent(agent);
        Object.assign(s, { state: 'stopped', busy: false, pid: null });
        emit('status', clone(s));
        pushState();
        return clone(s);
      },
      restart: async (agent) => {
        await api.sessions.stop(agent);
        return api.sessions.start(agent);
      },
      write: async (agent, data) => {
        if (needAgent(agent).state !== 'running') throw new Error('Dieser Agent läuft nicht.');
        output(agent, String(data).replace(/\r/g, '\r\n'));
        return true;
      },
      resize: async (agent) => {
        needAgent(agent);
        return true;
      },
      buffer: async (agent) => {
        needAgent(agent);
        return buffers[agent];
      },
      snapshot: async (agent) => ({ data: buffers[agent], cursor: cursors[agent], startedAt: needAgent(agent).startedAt }),
      onData: on('data'),
      onStatus: on('status'),
    },
    composer: {
      send: async ({ to, text }) => {
        const body = String(text ?? '').trim();
        if (!body) throw new Error('Die Nachricht ist leer.');
        const targets = to === 'both' ? AGENTS : [to];
        targets.forEach(needAgent);
        const results = targets.map((agent) => {
          const running = state.sessions.find((s) => s.agent === agent).state === 'running';
          const error = running ? null : 'Agent läuft nicht – Nachricht nicht gesendet.';
          const item = { id: `m${++seq}`, at: now().toISOString(), agent, kind: 'owner', title: body, text: '', delivery: running ? 'written' : 'failed' };
          state.activity[agent].push(error ? { ...item, error } : item);
          if (running) output(agent, `> ${body}\r\n`);
          return { agent, ok: running, error };
        });
        pushState();
        return { results };
      },
    },
    tasks: {
      setStatus: async (id, status) => {
        const t = state.tasks.find((x) => x.id === id);
        if (!t) throw new Error(`Aufgabe ${id} gibt es in diesem Projekt nicht.`);
        t.status = status;
        t.lastLog = `Status → ${status} (Oktober Desktop)`;
        pushState();
        return clone(t);
      },
      dispatch: async () => {
        const sent = [];
        const skipped = [];
        for (const agent of ['claude', 'codex']) {
          const next = state.tasks.find((x) => x.owner === agent && x.status === 'todo');
          if (next) sent.push({ agent, task: next.id, message: `mock-${next.id}` });
          else skipped.push({ agent, reason: 'keine bereite Aufgabe' });
        }
        return { sent, skipped };
      },
    },
    approvals: {
      answer: async (id, text) => {
        const a = state.approvals.find((x) => x.id === id);
        if (!a) throw new Error('Diese Freigabe gibt es nicht mehr.');
        if (a.answer) throw new Error('Diese Freigabe ist schon beantwortet.');
        if (!String(text ?? '').trim()) throw new Error('Die Antwort ist leer.');
        a.answer = String(text).trim();
        pushState();
        return clone(a);
      },
    },
    files: {
      read: async (name) => {
        const texts = {
          brief: '# Oktober Desktop — Project Brief\n\nBeispieltext aus dem Mock.',
          masterPrompt: '# Oktober Desktop — Master Prompt\n\nBeispieltext aus dem Mock.',
          goals: '# Ziele\n\n## G-1 Oktober als Desktop-App\nErfolg: Eine klare Oberfläche.',
          decisions: '# Entscheidungen\n\n- D-001 Electron',
          board: '# Board\n\nBeispiel.',
          idea: '# Idee\n\nOktober als .exe.',
        };
        if (!(name in texts)) throw new Error(`Unbekannte Datei „${name}“.`);
        return { name, path: `${state.project.path}\\${name}.md`, text: texts[name] };
      },
      reveal: async () => true,
    },
    shell: {
      openExternal: async (url) => {
        if (!/^https:\/\//.test(String(url))) throw new Error('Nur https-Links werden geöffnet.');
        return true;
      },
    },
  };
  return api;
}
