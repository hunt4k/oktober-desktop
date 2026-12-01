# Oktober Desktop — Project Brief

> Generated with the Projekt-Formel inside Oktober (project
> `oktober-exe-programm`). English by design; messages and UI are German.

## 1. Idea

**What:** Oktober as a Windows program: one dark window ("Oktober Glass"
since 0.2.0; "Oktober Black" in 0.1.0) that replaces `start.bat` + Windows Terminal. It shows the project's goal,
progress and approvals, runs Claude (Boss) and Codex (Manager) as embedded
terminal sessions side by side, and lets the owner talk to Claude, Codex or
both from one input field.
**For whom:** The owner (WIED), who starts projects and reads along without
juggling terminal windows.
**Success:** Double-click `Oktober.exe` → pick or create a project → both
agents run visibly inside the window; goals, tasks and approvals update live
from `.oktober/`; a message to "Beide" arrives in both sessions.
**Not included:** No server or cloud service, no own AI logic, no change to the
Oktober file protocol.

Binding look since 0.2.0: the owner-supplied "Oktober Glass" reference build
(D-022), transferred strictly 1:1 by the project `../desig-uebertragen` (its
`reference/MANIFEST.md` pins every byte). The 0.1.0 look ("Oktober Black")
came from `brand/oktober-black-claude.mp4`. Merksatz from the idea: both
halves delegate to subagents — Claude: Opus 5.5 (main), Sonnet 5.5, Haiku;
Codex: Sol 6.1, GPT 6 Luna, GPT 6 Astra; effort Max/Ultra everywhere.

## 2. Skills and MCPs

| Skill / MCP | Agent | What it contributes |
|---|---|---|
| `motion-design` (installed) | both | Timing, easing, choreography for the UI motion |
| `wied-visual` (installed) | Codex | WIED checks on every visual |
| `hyperframes` (installed) | Codex | Optional promo clip of the app |
| `/design-sync` (built in) | Claude | Only if the owner moves the design system to Claude Design |

Searched skills.sh for Electron, PTY and terminal skills: the Electron results
are either upgrade tooling for Electron itself or unaudited generic bundles
that add nothing beyond mainstream docs, so none were installed.

## 3. Architecture

### Overview
An Electron app. The **main process** (`src/`) owns every file and process:
it reads the opened project's `.oktober/` by polling, runs `claude` and `codex`
in pseudo-terminals (node-pty) in the project folder, and writes owner input
into those terminals. The **renderer** (`ui/`, `styles/`, `assets/`) is plain
HTML/CSS/ES modules, sandboxed, and talks to the main process only through
`window.oktober` from `src/main/preload.cjs`.

### Components
| Component | Responsibility | Technology | Lane |
|---|---|---|---|
| `src/main/main.mjs` | App lifecycle, frameless window, single instance, quit guard | Electron | Claude |
| `src/main/ipc.mjs` | IPC handlers; validates every renderer call | Electron IPC | Claude |
| `src/main/preload.cjs` | `window.oktober` API via `contextBridge` | CommonJS (preload) | Claude |
| `src/contract.md` | ProjectState, AgentSession, ActivityItem, channels | Markdown | Claude |
| `src/vendor/oktober-lib/` | Reviewed copy of the hub protocol library + `VERSION.json`; refreshed by `scripts/vendor-oktober-lib.mjs` | ESM | Claude |
| `src/core/state.mjs` | Snapshot of goals, tasks, messages, decisions, approvals, progress | Node fs | Claude |
| `src/core/watch.mjs` | 2 s polling, diff, events to the renderer | timers | Claude |
| `src/core/sessions.mjs` | PTY per agent: spawn, write, resize, buffer, exit, restart, status | node-pty | Claude |
| `src/core/agents.mjs` | Launch command per agent: executable lookup, kickoff prompt, model/effort flags, PATH | Node | Claude |
| `src/core/activity.mjs` | Merge messages, task changes, owner lines into per-agent feeds | Node | Claude |
| `src/core/approvals.mjs` | Append `Antwort: …` to `to-human/` files | Node fs | Claude |
| `src/core/projects.mjs` | Hub discovery, project list, recent, create via hub scaffold | Node | Claude |
| `src/core/settings.mjs` | `%APPDATA%\Oktober\settings.json` | JSON | Claude |
| `ui/` | Shell, views, components, mock API | HTML, ES modules | Codex |
| `styles/` | Tokens and app CSS ("Oktober Glass"; backdrop in `glass.css`) | CSS | Codex |
| `assets/` | Icons (SVG), app icon `.ico`, installer art | SVG, ICO | Codex |
| `motion/concepts/oktober-desktop/` | Motion concept from the video | Markdown | Claude |
| `motion/ui/` | Popover, panel, card, status motion | CSS + WAAPI | Codex |
| `build/electron-builder.yml` | NSIS per-user installer | electron-builder | Claude |
| `tests/` | `node --test` suites, Playwright `_electron` smoke | Node, Playwright | Codex |

### Data flow
1. Owner starts `Oktober.exe`. Main loads settings, finds the hub, lists
   projects; the renderer shows the last project or the project picker.
2. Opening a project: `state.mjs` builds a `ProjectState`; `watch.mjs` polls
   every 2 s and pushes diffs (`state:changed`).
3. `sessions.mjs` starts both agents (unless disabled in settings) with the
   same kickoff prompts as `.oktober/bin/launch/{boss,manager}.bat`. Terminal
   output streams to the renderer (`session:data`) and into a ring buffer, so
   switching tabs never loses output.
4. Owner types in the composer and picks Claude / Codex / Beide. Main writes
   the text plus Enter into the chosen PTY(s) and records an owner line for the
   activity feed.
5. Agents write messages/tasks in `.oktober/`. `activity.mjs` turns them into
   feed items: messages from Claude in the Claude panel, from Codex in the
   Codex panel; `TASK` → "Auftrag an Codex übergeben"; `DONE` → review card.
6. Unread `FREIGABE`/`FRAGE` in `to-human/` drive the approval card. Answering
   in the app appends `Antwort: <text>` to that file — the path `OKTOBER.md` §5
   already defines for the owner. The agents pick it up as usual.
7. Closing the window asks for confirmation, then ends both sessions.

```mermaid
flowchart LR
  O[Owner] --> R[Renderer ui/]
  R <-->|window.oktober IPC| M[Main src/]
  M -->|poll 2 s| K[(.oktober/)]
  M -->|node-pty| C[claude]
  M -->|node-pty| X[codex]
  C & X -->|files| K
  M -->|scaffold.mjs| H[Hub folder]
```

### Project layout
```
oktober-exe-programm/
├── package.json               scripts: start, test, test:e2e, dist
├── build/electron-builder.yml NSIS installer config (Claude)
├── scripts/vendor-oktober-lib.mjs  refresh the vendored protocol library (Claude)
├── src/                       main process (Claude)
│   ├── contract.md            the renderer contract
│   ├── main/{main.mjs, ipc.mjs, preload.cjs}
│   ├── core/{serve, state, watch, sessions, agents, activity, approvals, projects, settings}.mjs
│   └── vendor/oktober-lib/    hub protocol library copy + VERSION.json
├── ui/                        renderer (Codex)
│   ├── index.html · app.mjs · mock-api.mjs
│   ├── views/                 overview, tasks, conversations, files, settings, projects
│   └── components/            sidebar, stat-card, agent-panel, terminal-view, composer, recipient-popover, approval-dialog
├── styles/{tokens.css, app.css}   (Codex)
├── assets/                    icons, icon.ico, installer art (Codex)
├── motion/concepts/oktober-desktop/  (Claude) · motion/ui/ (Codex)
├── tests/                     node --test + Playwright (Codex)
└── dist/                      build output, git-ignored
```

### Lanes in this project
As `OKTOBER.md` §3, plus: `package.json`, `package-lock.json`, `build/`,
`scripts/` and `.gitignore` belong to **Claude**; Codex proposes dependency changes.
`ui/mock-api.mjs` is written by Claude in step 1 and then belongs to Codex.

### Decisions
| Decision | Alternative considered | Why the alternative lost |
|---|---|---|
| Electron | Tauri; WinUI/.NET; webview wrapper around Windows Terminal | Tauri needs a Rust toolchain and a Rust PTY; .NET has no mature embedded terminal; Electron bundles Node, so the hub's zero-dep `.mjs` protocol library runs unchanged, and node-pty + xterm.js is the VS Code terminal stack |
| node-pty 1.1.x | `@homebridge/node-pty-prebuilt-multiarch`; child_process pipes | 1.1.0 ships win32-x64 N-API prebuilds (checked in the npm tarball), so no Visual Studio; pipes break the agents' TUIs (no TTY) |
| Vendored, versioned copy of the hub protocol library; projects read as data only (D-009, Codex objection) | Dynamic import of each project's `.oktober/bin/lib`; own re-implementation | Importing runs project code with main-process rights; a re-implementation drifts. Drift of the copy is visible via `VERSION.json` and `ProjectState.protocol` |
| Owner input typed into the PTY | New `OWNER` message type that wakes `wait` | Typing is what the owner does in `start.bat` today, needs no protocol change; the wake-up type is a hub change, proposed separately |
| Polling 2 s | `fs.watch` / chokidar | Same reason as the hub: unreliable on OneDrive-synced Desktop folders |
| Plain HTML/CSS/ES modules renderer | React/Vue + bundler | ~8 views and no complex client state; no build step keeps Codex's lane simple and the CSP tight |
| Sandboxed renderer, single preload API | `nodeIntegration` | The renderer shows text written by agents; it must never reach the file system directly |
| NSIS per-user installer only (owner, Phase 4) | Portable exe; MSI; MSIX | Owner chose the installer only; NSIS per-user needs no admin; MSIX needs signing |
| Pure black and white UI, no WIED colors (owner, Phase 4) | WIED red as accent; full WIED palette | Owner wants the video 1:1; the app is a neutral Oktober product, so `brand/WIED-STANDARDS.md` does not govern its UI (it still governs WIED material) |
| Agents start as soon as a project opens (owner, Phase 4) | Start button | Same behavior as `start.bat`; owner accepts token use from opening |
| The app replaces `start.bat` and `neues-projekt.bat` (owner, Phase 4) | App as an addition | Owner's choice; the hub switch is a separate, approved change at the end (step 14), the `.bat` files stay until then |
| Original vendor marks, in their vendor colours since 0.2.0 (D-021, D-023) | Neutral glyphs; monochrome marks (0.1.0) | The owner asked for the originals (D-021); the Glass reference shows them in colour (D-023) |
| Oktober Glass taken 1:1 from the owner-supplied build (D-022) | Redesign by hand; fixing its known defects | The owner supplied the finished design and chose strictly 1:1; byte and pixel comparisons prove it, and defects are only reported |
| Shipped text files pinned to LF in `.gitattributes` (D-025) | `text=auto` with `core.autocrlf=true` | A checkout would rewrite CSS/HTML/JSON with CRLF, and builds would no longer match the reference bytes |
| Settings in `%APPDATA%\Oktober` | In each project | Models and hub path are per owner, not per project; per-project `autonomy` stays in `oktober.config.json` |

### Assumptions
| # | Assumption | Cost if wrong |
|---|---|---|
| 1 | Windows 10/11 x64 only | medium |
| 2 | Hub at `C:\Users\HFL\Desktop\oktober` (settable); needed only for new projects | low |
| 3 | Owner input is written to the PTY; the CLI controls queueing and steering during tools. Installed Codex acknowledged input sent during an observed wait; the earlier request's final reply was superseded. Claude measurement remains unavailable due to its account limit. See `reports/abnahme-2026-10-09.md`. | medium |
| 4 | **Updated 2026-11-24 (0.2.1, hub D-026):** Claude `--model claude-opus-5-5 --effort xhigh`, subagents `claude-opus-5-5` via `CLAUDE_CODE_SUBAGENT_MODEL`; Codex `-m gpt-6.2-astra -c model_reasoning_effort=high`, subagents `gpt-6.2-astra`; GPT-6.2 needs Codex CLI 0.172+ (verified with `codex exec`) | low |
| 5 | Unsigned build; SmartScreen warns once | low |
| 6 | Closing the window ends both sessions after confirmation | low |
| 7 | Font: Inter (OFL-1.1, bundled) as the closest match to the video; Codex may propose another OFL font | low |

### Risks
- An agent's TUI renders badly in xterm.js → same stack as VS Code; fall back
  to "In eigenem Fenster öffnen" (spawns the existing launcher `.bat`).
- node-pty prebuild missing for a future Electron ABI → pin Electron and
  node-pty together in `package.json`; `npm run dist` fails loudly.
- Both agents and the app write `.oktober/` → the app writes only owner
  answers (`Antwort:` lines) and nothing else.
- Agent output contains escape sequences or links → xterm.js renders, links
  open only via `shell.openExternal` after an `https:` check.

## 4. Details (Phase 4)

### Confirmed with the owner (2026-10-09)
- Delivery → **installer only**: `Oktober Setup <v>.exe`, per-user, no admin,
  Start-menu and desktop shortcut. No portable build.
- Look → **pure black and white**, 1:1 like `brand/oktober-black-claude.mp4`,
  no WIED colors in the app UI. Superseded on 2026-10-12 by **Oktober Glass**
  (owner-supplied build, strictly 1:1, still no WIED; D-022).
- Opening a project → **both agents start immediately**.
- Hub → **the app replaces** `start.bat` and `neues-projekt.bat`. Done as the
  last step with an owner `FREIGABE` (hub edits are outside this folder).

### Decided without asking
- Name "Oktober", `Oktober.exe`, Windows 10/11 x64.
- German UI with "du"; original Claude and Codex symbols (D-021), shown in their vendor colours since 0.2.0 (D-023; monochrome in 0.1.0).
- Default models Opus/max (subagents Sonnet, Haiku available) and
  Sol 6.1/ultra; editable in settings.
- Unsigned build; signing only with an owner approval (costs money).
- Because the app replaces `start.bat`, it also runs the hub's tool check
  (`doctor`) at startup and points to `einrichten.bat` when a tool is missing.

## 5. Setup

Prerequisites: Node.js 22+, Git, `claude`, `codex` (the hub's `einrichten.bat`
installs them). Then in this folder:

```bash
npm install
npm start
```

## Commands and conventions
- Start (dev): `npm start`
- Unit tests: `node --test "tests/*.test.mjs"`
- Smoke test: `npm run test:e2e`
- Build: `npm run dist` → `dist/` (0.2.2 was built with `--config.directories.output=dist/0.2.2`, 0.2.1 with `--config.directories.output=dist/0.2.1`, 0.2.0 with `--config.directories.output=dist/0.2.0`, so the older `dist/win-unpacked` stayed untouched; D-024)
- Asset check: `node assets/check-assets.mjs` (lists the known reference contrast findings of Oktober Glass explicitly; fails on anything else)
- Line endings: shipped text files are pinned to LF in `.gitattributes` (D-025); keep it that way, or builds stop matching the reference bytes.
- Renderer code never imports Node modules; everything goes through `window.oktober`.
- UI text German with "du"; code, comments, commits English.

## 6. Definition of done
See `MASTER-PROMPT.md` → Definition of done.

## 7. Status

| Phase | State |
|---|---|
| 0 Idea | done |
| 1 Skills / MCP | done |
| 2 Master Prompt | done, Codex review merged (D-010) |
| 3 Architecture | done |
| 4 Details | done |
| 5 Handover | done — written into this folder |

### Build status (2026-10-09)
| Goal | State | Evidence |
|---|---|---|
| G-1 Live project view | done | Installed ConPTY integration: live task ≤3 s, real approval file answered, all views usable |
| G-2 Agents in the window | implemented; final Claude validation limited by account quota | Real Codex confirms composer and input during wait; fixture agents verify both routes and lifecycle. Claude launches; fresh reply/Wait measurement pending until quota reset at 18:30 |
| G-3 Look and motion | done, accepted under owner's delegated approval D-020 | Reference states 1/8/16 s, 1920×1080 and 1280×800, M1–M10, reduced motion, installed UI tests |
| G-4 Projects, tools, settings | done | Real scaffold, missing-tool PATH test, settings persistence and new launch values verified |
| G-5 Installer and hub switch | done | Final NSIS installation, desktop/start-menu shortcuts; approved hub commit `585ab26`, synced projects, installed launch/fallback test |

Release evidence and remaining provider constraint: `reports/abnahme-2026-10-09.md`. Start via the **Oktober** desktop shortcut or the project's `start.bat`. Installer: `dist/Oktober Setup 0.1.0.exe`.

### Build status (2026-10-12) — 0.2.0 "Oktober Glass"
| Check | State | Evidence |
|---|---|---|
| Design in source, byte for byte | done | The 12 design files equal the owner's reference build (SHA-256 per file in `../desig-uebertragen/reference/MANIFEST.md`) |
| Packaged app vs reference | done | `app.asar` contents: 418 files, only `package.json` (version) and `assets/check-assets.mjs` differ; installer embeds the same `app.asar` |
| Screenshots vs reference | done | 28 states × 2 sizes: 26 pixel-identical with a reference run, 2 within the reference's own measured raster variation (D-015 in the transfer project); old design rejected 28/28 |
| Tests | done | Unit 17/17, asset check green with 9 pinned reference contrast findings, E2E 42/42 against the packaged exe |
| Known reference findings | reported, not fixed (owner: strictly 1:1) | Input borders below 3:1, muted text below 4.5:1 on bright glass: `../desig-uebertragen/reports/design-findings.md` |

Evidence: `reports/abnahme-2026-10-12-glass.md`. Installer: `dist/0.2.0/Oktober Setup 0.2.0.exe` (the owner installs it; agents never run it).
