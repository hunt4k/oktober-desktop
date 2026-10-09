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

/** Options: { previewAfterMs = 4000, now = () => new Date() } */
export function createMockApi({ previewAfterMs = 4000, now = () => new Date() } = {}) {
  let state = sampleState();
  let settings = {
    hubPath: 'C:\\Users\\HFL\\Desktop\\oktober',
    projectsPath: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte',
    autoStartAgents: true,
    agents: {
      claude: { model: 'opus', effort: 'max', subagentModel: 'sonnet' },
      codex: { model: 'gpt-6.1-sol', effort: 'ultra', subagentModel: '' },
    },
    recent: [state.project.path, 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\probelauf'],
  };
  const buffers = { claude: BANNER.claude, codex: BANNER.codex };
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
    emit('data', agent, chunk);
  };
  const needAgent = (agent) => {
    if (!AGENTS.includes(agent)) throw new Error(`Unbekannter Agent „${agent}“.`);
    return state.sessions.find((s) => s.agent === agent);
  };

  if (previewAfterMs > 0) {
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
        ok: true,
        tools: ['node', 'git', 'claude', 'codex', 'wt', 'ffmpeg'].map((name) => ({ name, found: true, path: `C:\\mock\\${name}.exe`, required: ['node', 'git', 'claude', 'codex'].includes(name) })),
        einrichtenPath: 'C:\\Users\\HFL\\Desktop\\oktober\\einrichten.bat',
      }),
    },
    settings: {
      get: async () => clone(settings),
      set: async (patch) => {
        settings = { ...settings, ...clone(patch) };
        return clone(settings);
      },
    },
    projects: {
      list: async () => [
        { path: state.project.path, name: 'Oktober Desktop', slug: 'oktober-desktop', isHub: false, lastOpened: at('10:20'), goalTitle: 'Oktober als Desktop-App' },
        { path: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\probelauf', name: 'Probelauf', slug: 'probelauf', isHub: false, lastOpened: `2026-10-07T11:40:00+02:00`, goalTitle: null },
        { path: 'C:\\Users\\HFL\\Desktop\\oktober', name: 'Oktober', slug: 'oktober', isHub: true, lastOpened: null, goalTitle: null },
      ],
      open: async () => clone(state),
      current: async () => clone(state),
      create: async ({ name }) => {
        if (!name || !String(name).trim()) throw new Error('Bitte gib dem Projekt einen Namen.');
        const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        return { path: `C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\${slug}`, name: String(name).trim(), slug, isHub: false, lastOpened: null, goalTitle: null };
      },
      onState: on('state'),
    },
    sessions: {
      list: async () => clone(state.sessions),
      start: async (agent) => {
        const s = needAgent(agent);
        Object.assign(s, { state: 'running', startedAt: now().toISOString(), exitCode: null });
        emit('status', clone(s));
        return clone(s);
      },
      stop: async (agent) => {
        const s = needAgent(agent);
        Object.assign(s, { state: 'stopped', busy: false, pid: null });
        emit('status', clone(s));
        return clone(s);
      },
      restart: async (agent) => {
        await api.sessions.stop(agent);
        return api.sessions.start(agent);
      },
      write: async (agent, data) => {
        needAgent(agent);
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
