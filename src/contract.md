# Renderer contract — `window.oktober`

Owner: Claude. The renderer (`ui/`) uses **only** this API. The main process
implements it in `src/main/preload.cjs` + `src/main/ipc.mjs`; `ui/mock-api.mjs`
implements the same API with sample data from `brand/oktober-black-claude.mp4`.
Changes go through a `TASK` from Claude. Version: **1**.

## Rules
- Every method returns a Promise. Errors reject with `Error(message)`; the
  message is German and safe to show.
- Events: `on<Name>(callback)` returns an `unsubscribe()` function.
- Times are ISO 8601 strings with offset (`2026-10-09T10:24:00+02:00`). The UI
  formats them (`10:24`).
- All text from agents (titles, bodies, terminal output) is untrusted. Render
  with `textContent`, never `innerHTML`. Markdown is rendered by a small
  escaping renderer in `ui/` (no raw HTML pass-through).
- Agent ids: `'claude' | 'codex'`. Recipient ids: `'claude' | 'codex' | 'both'`.

## Picking the API
```js
// ui/app.mjs
const useMock = !window.oktober?.projects || new URLSearchParams(location.search).has('mock');
const api = useMock ? (await import('./mock-api.mjs')).createMockApi() : window.oktober;
```

## API
| Method | Returns | Notes |
|---|---|---|
| `app.info()` | `{ version, platform, contract: 1 }` | |
| `window.minimize()` / `window.toggleMaximize()` / `window.close()` | `true` | `close` asks for confirmation in main when agents run |
| `window.onMaximizedChange(cb)` | unsubscribe | `cb(isMaximized)` |
| `tools.check()` | `ToolCheck` | runs the hub `doctor` checks |
| `settings.get()` | `Settings` | |
| `settings.set(patch)` | `Settings` | shallow merge per top-level key; validated |
| `projects.list()` | `ProjectSummary[]` | hub + projects folder, most recently opened first |
| `projects.open(path)` | `ProjectState` | closes the current project's sessions, opens this one, starts agents if `settings.autoStartAgents` |
| `projects.current()` | `ProjectState \| null` | |
| `projects.create({ name, idea })` | `ProjectSummary` | via the hub's `scaffold.mjs`, no start; then call `open` |
| `projects.onState(cb)` | unsubscribe | `cb(ProjectState)` — full snapshot after any change (polling, ≤ 3 s) |
| `sessions.list()` | `AgentSession[]` | |
| `sessions.start(agent)` / `stop(agent)` / `restart(agent)` | `AgentSession` | |
| `sessions.write(agent, data)` | `true` | raw terminal input from xterm (keys) |
| `sessions.resize(agent, cols, rows)` | `true` | integers 10–500 / 5–200 |
| `sessions.buffer(agent)` | `string` | last ~200 KB of output incl. escape codes, to restore xterm |
| `sessions.onData(cb)` | unsubscribe | `cb(agent, chunk)` |
| `sessions.onStatus(cb)` | unsubscribe | `cb(AgentSession)` |
| `composer.send({ to, text })` | `{ delivered: AgentId[] }` | types `text` + Enter into the PTY(s); adds an `owner` activity item |
| `approvals.answer(id, text)` | `Approval` | appends `Antwort: <text>` to the `to-human/` file |
| `files.read(name)` | `{ name, path, text }` | `name` ∈ `brief`, `masterPrompt`, `goals`, `decisions`, `board`, `idea` |
| `files.reveal(name?)` | `true` | opens Explorer at the file or, without `name`, the project folder |
| `shell.openExternal(url)` | `true` | `https:` only |

## Shapes

```ts
type AgentId = 'claude' | 'codex';

interface ToolCheck {
  ok: boolean;                      // all required tools found
  tools: { name: 'node'|'git'|'claude'|'codex'|'wt'|'ffmpeg'; found: boolean; path: string|null; required: boolean }[];
  einrichtenPath: string | null;    // hub einrichten.bat, if the hub was found
}

interface Settings {
  hubPath: string | null;           // default C:\Users\<you>\Desktop\oktober if it exists
  projectsPath: string | null;      // default <hub>\..\Oktober-Projekte
  autoStartAgents: boolean;         // default true (D-006)
  agents: {
    claude: { model: string; effort: 'low'|'medium'|'high'|'xhigh'|'max'; subagentModel: string };
    codex:  { model: string; effort: string };
  };                                // defaults: opus/max/sonnet · gpt-6.1-sol/ultra
  recent: string[];                 // project paths, newest first (max 8)
}

interface ProjectSummary {
  path: string; name: string; slug: string;
  isHub: boolean; lastOpened: string | null;
  goalTitle: string | null;         // current goal, for the switcher subtitle
}

interface ProjectState {
  contract: 1;
  updatedAt: string;
  project: { path: string; name: string; slug: string; autonomy: string; hubPath: string | null };
  goals: Goal[];
  currentGoal: Goal | null;         // first goal (by priority, then id) with open tasks; else the last goal
  tasks: Task[];
  progress: { done: number; total: number };   // tasks, excluding status "proposed"
  approvals: Approval[];            // unread to-human messages, P1 first
  unread: { claude: number; codex: number; human: number };
  decisions: Decision[];            // newest first, max 50
  activity: { claude: ActivityItem[]; codex: ActivityItem[] };  // oldest first, max 100 each
  sessions: AgentSession[];
}

interface Goal { id: string; title: string; success: string; priority: number; done: number; total: number }

interface Task {
  id: string; title: string; goal: string; owner: AgentId; lane: string;
  status: 'proposed'|'todo'|'doing'|'review'|'done'|'blocked';
  priority: 'P1'|'P2'|'P3'; dependsOn: string[];
  updated: string | null;           // time of the last log line, else file mtime
  lastLog: string | null;           // text of the last log line
}

interface Approval {
  id: string;                       // message id (file name without .md)
  type: 'FREIGABE'|'FRAGE'|'INFO'; from: AgentId; priority: 'P1'|'P2'|'P3';
  title: string; body: string;      // body: Markdown, untrusted
  created: string; answer: string | null;   // existing "Antwort:" line, if any
}

interface Decision { id: string; date: string; text: string; reason: string }

interface AgentSession {
  agent: AgentId;
  state: 'missing'|'stopped'|'starting'|'running'|'exited';
  busy: boolean;                    // output within the last 4 s
  pid: number | null; startedAt: string | null; exitCode: number | null;
  model: string; effort: string;
  error: string | null;             // German, e.g. "codex wurde nicht gefunden – einrichten.bat ausführen"
}

interface ActivityItem {
  id: string; at: string; agent: AgentId;   // the panel it belongs to
  kind:
    | 'owner'      // "DU 10:24" — the owner's composer text sent to this agent
    | 'said'       // "CLAUDE 10:24" — a message this agent wrote (title + short body)
    | 'incoming'   // "AUFTRAG VON CLAUDE 10:25" — a message from the other agent to this one
    | 'handoff'    // "→ Auftrag an Codex übergeben 10:25" — this agent sent a TASK
    | 'plan'       // "Unser nächster Schritt" checklist — tasks of the current goal owned by this agent
    | 'review'     // design-preview / result card — this agent sent DONE
    | 'status';    // small grey line, e.g. "Vorschau wird vorbereitet" (task moved to doing)
  title: string;                    // one line
  text: string;                     // may be '' ; plain text, untrusted
  type?: string;                    // message type for said/incoming/handoff/review
  task?: string;                    // T-xxx
  items?: { id: string; title: string; done: boolean; current: boolean }[];   // kind 'plan' only
}
```

## Video → contract
| Video element | Source |
|---|---|
| "Aktuelles Ziel" card | `currentGoal.title` + `currentGoal.success` (short) |
| "Fortschritt 8 / 12 Aufgaben" | `progress` |
| "Designvorschau / 1 Freigabe" card | `approvals.length`; click → approval dialog |
| "2 Agenten aktiv" | `sessions.filter(s => s.state === 'running').length` |
| Agent status chip "Plant" / "Gestaltet" | `busy` → "Arbeitet", running & !busy → "Bereit", `exited` → "Beendet", `missing` → "Fehlt" |
| Sidebar counters | Aufgaben: open tasks; Gespräche: `unread.human` |
| "Lokal verbunden" | always local; white dot, grey when no project is open |
| Composer "An beide" | `composer.send({ to: 'both' })` |
