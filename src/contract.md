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

## Process and data rules (main side, binding)
- Opening a project **reads its files as data**. The app never imports or runs
  JavaScript from a project or the hub; protocol code comes from the vendored
  copy in `src/vendor/oktober-lib/` (see `VERSION.json` there), D-009.
- Every operation takes the project root explicitly; the main process never
  changes its working directory.
- Process tree: stopping, restarting, switching projects and quitting end the
  agent **and all its child processes** (`taskkill /T`); a start never runs
  while an old process for the same agent is alive.
- Polling tolerates half-written or locked files: keep the last complete state,
  retry, and set `ProjectState.error` only when the problem persists (> 10 s).
- Names, ideas and paths are passed as arguments, never interpolated into a
  shell command.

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
| `sessions.snapshot(agent)` | `{ data, cursor, startedAt }` | buffer plus the number of characters this session has emitted so far (additive, Codex proposal, D-018) |
| `sessions.onData(cb)` | unsubscribe | `cb(agent, chunk, cursor)`; `cursor` = characters emitted by the session including this chunk. Restore: subscribe, take `snapshot`, then append only `chunk.slice(chunk.length - (cursor - snapshot.cursor))` of chunks with `cursor > snapshot.cursor` |
| `sessions.onStatus(cb)` | unsubscribe | `cb(AgentSession)` |
| `composer.send({ to, text })` | `{ results: { agent: AgentId; ok: boolean; error: string \| null }[] }` | per recipient: writes `text` + Enter into that PTY. `ok` means **written to the terminal**, not read by the agent. Never throws for one failed recipient of `both`; rejects only for invalid input. Adds one `owner` activity item per recipient with its `delivery`. The UI keeps the text in the composer if any recipient failed |
| `approvals.answer(id, text)` | `Approval` | appends `Antwort: <text>` to that file in the **open project's** `to-human/`. Rejects with a German message if the id is unknown, already answered, or the file was archived meanwhile. Afterwards `answer` is set and the card shows "beantwortet – wartet auf Agent" until the agent archives the file |
| `tasks.setStatus(id, status)` | `Task` | sets `status:` in that task file of the **open project** (`proposed`, `todo`, `doing`, `review`, `done`, `blocked`) and appends `- <time> owner: Status a → b (Oktober Desktop)` to its `## Log`. Nothing else in the file changes. Rejects with a German message for an unknown id or status. Same status: no write |
| `tasks.dispatch()` | `{ sent: { agent: AgentId; task: string; message: string }[]; skipped: { agent: AgentId; reason: string }[] }` | per agent: the next ready task (status `todo`, every `depends_on` done, P1 first) goes to that agent's inbox as a `TASK` from the owner (`from: human`, hub D-028). Skips an agent with a `doing` task or an unread message about that task. A file, not keystrokes: the agent's `wait` loop wakes on it |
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
    codex:  { model: string; effort: string; subagentModel: string; fullAccess: boolean };
                                    // subagentModel '' = Codex decides per spawn
                                    // fullAccess (default true, D-016): --ask-for-approval never --sandbox danger-full-access
  };                                // defaults: claude-opus-5-5/xhigh/claude-opus-5-5 · gpt-6.2-astra/high/gpt-6.2-astra (hub D-026)
                                    // known Codex models: gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-sol, gpt-6-astra (max|ultra), gpt-6-luna (max, no ultra); GPT-6.2 needs Codex CLI 0.172+;
                                    // set() rejects a known model with an unsupported effort, never substitutes silently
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
  error: string | null;             // persistent read problem (German); the rest is the last complete state
  protocol: { supported: string; compatible: boolean };   // vendored lib version vs. project; incompatible → read-only view + hint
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
                                    // missing: CLI not found · starting: spawned, no output yet
                                    // running: process alive and has printed · exited: ended (exitCode ≠ 0 → failed)
  busy: boolean;                    // output within the last 4 s; running && !busy may mean "waits for input"
                                    // (login, permission prompt) — the Terminal tab is the source of truth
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
  delivery?: 'written' | 'failed';  // kind 'owner' only
  error?: string;                   // kind 'owner' with delivery 'failed'
}
```

## Video → contract
| Video element | Source |
|---|---|
| "Aktuelles Ziel" card | `currentGoal.title` + `currentGoal.success` (short) |
| "Fortschritt 8 / 12 Aufgaben" | `progress` |
| "Designvorschau / 1 Freigabe" card | `approvals.length`; click → approval dialog |
| "2 Agenten aktiv" | `sessions.filter(s => s.state === 'running').length` |
| Agent status chip "Plant" / "Gestaltet" | `starting` → "Startet", running & `busy` → "Arbeitet", running & !busy → "Bereit", `exited` → "Beendet" (≠ 0: "Fehler"), `stopped` → "Gestoppt", `missing` → "Fehlt" |
| Sidebar counters | Aufgaben: open tasks; Gespräche: `unread.human` |
| "Lokal verbunden" | always local; white dot, grey when no project is open |
| Composer "An beide" | `composer.send({ to: 'both' })` |
