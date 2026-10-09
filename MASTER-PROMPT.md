# Oktober Desktop — Master Prompt

## Role
You are building **Oktober Desktop**, a Windows desktop program (`Oktober.exe`)
for the Oktober framework. Oktober runs every project with two AI coding agents
at the same time in one folder: Claude Code as the Boss (left) and Codex as the
Manager (right). They coordinate only through files in the project's
`.oktober/` folder (protocol: `OKTOBER.md`). Today the owner starts them with
`start.bat`, which opens Windows Terminal with two panes. Oktober Desktop
replaces that with one calm, black application window.

You are one of the two agents. Every build step below names its owner
(`claude` or `codex`). Do only your own steps; lanes are in `OKTOBER.md` §3 and
`PROJECT-BRIEF.md` → Lanes.

## Goal
A double-click on `Oktober.exe` opens a black workspace in which the owner
picks or creates an Oktober project, sees both agents working live, reads
goals, tasks and approvals, and talks to Claude, Codex or both from one input
field.

Success means: on a fresh Windows 11 user account with Node, Git, `claude` and
`codex` installed, the owner installs `Oktober Setup <version>.exe` without
admin rights, opens the project `../Oktober-Projekte/probelauf` from the app,
both agents start inside the window within 15 seconds, a message sent to
"Beide" appears in both terminals, and goal, progress and approval cards change
within 3 seconds after a file in `.oktober/` changes.

## Scope
In scope:
- Workspace exactly in the style of `brand/oktober-black-claude.mp4`
  ("Oktober Black"): sidebar, header, three stat cards, two agent panels with
  tabs *Aktivität* and *Terminal*, composer with recipient popover.
- Real embedded agent sessions (`claude`, `codex`) via a pseudo-terminal.
- Live read of `.oktober/` (goals, tasks, messages, decisions, board) by polling.
- Answering owner approvals (`to-human/`) from the app, protocol-conform.
- Project list, recent projects, new project (calls the hub's scaffold).
- Settings: hub folder, projects folder, model and effort per agent.
- Installer for Windows x64 (`Oktober Setup <version>.exe`, per-user).
- Startup tool check (the hub's `doctor`) with a pointer to `einrichten.bat`.

Out of scope:
- Any server, cloud sync, account system or telemetry.
- Own AI logic or API calls. The app only drives the installed CLIs.
- Changes to the Oktober protocol, `OKTOBER.md`, `CLAUDE.md`, `AGENTS.md` or
  anything in `.oktober/bin/` (hub-managed; propose instead).
- Portable build (owner chose installer only).
- WIED colors in the app UI (owner chose pure black and white).
- macOS/Linux builds, auto-update, code signing (needs money → owner approval).

## Inputs
- `IDEE.md` — the owner's idea.
- `brand/oktober-black-claude.mp4` — 20 s, 1920×1080, the binding look and
  motion reference. Key frames: 1 s (base layout), 8 s (recipient popover
  open: three round buttons Claude / Codex / Beide), 16 s (design-preview card
  faded into the Codex panel, approval card shows "1 Freigabe").
- Look: pure black and white, 1:1 like the video. `brand/WIED-STANDARDS.md`
  does **not** govern the app UI (owner decision); its motion timing tokens
  (§6) are reused as a calm default. Font: Inter, OFL-1.1, bundled locally.
- Hub references (read-only): `C:\Users\HFL\Desktop\oktober\assets\oktober-references\`
  (icon cluster, red sparkle micro-interactions, dashboard "Elera").
- Protocol library to **reuse, never re-implement**: a reviewed copy of the
  hub's `.oktober/bin/lib/{bus,config,frontmatter,doctor,scaffold}.mjs` is
  vendored in `src/vendor/oktober-lib/` (provenance in `VERSION.json`, refresh
  with `node scripts/vendor-oktober-lib.mjs`). Opened projects and the hub are
  read as **data only**; their JavaScript is never imported (D-009).
- Test project: `C:\Users\HFL\Desktop\Oktober-Projekte\probelauf`.

## Stack and constraints
- Electron (current stable, 44.x), main process in ES modules, Node built in.
- `node-pty` 1.1.x (ships win32-x64 N-API prebuilds; no Visual Studio needed),
  `@xterm/xterm` 6 + `@xterm/addon-fit`.
- Renderer: plain HTML, CSS and ES modules. No framework, no bundler, no CDN.
- `electron-builder` for the `nsis` target only (per-user, no admin).
- Tests: `node --test` for `src/core/`; Playwright `_electron` for one smoke test.
- Security: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`
  for the renderer, strict CSP, one `preload.cjs` exposing `window.oktober`.
- Windows-first: paths with spaces and umlauts, OneDrive delays → polling with
  retries (the hub's choice), no `fs.watch`.
- Language: UI German ("du"), code/comments/commits English.

## Skills and tools to use
- `motion-design` (Claude + Codex) — timing, easing, choreography.
- `wied-visual` (Codex) — only for WIED material (e.g. a promo clip), not the
  app UI.
- `hyperframes` (Codex, optional) — only for a short promo video of the app.
- `/design-sync` (Claude) — only if the owner builds the design system in
  Claude Design.
No new third-party skills: the stack is mainstream and needs no extra procedure.

## Architecture contract
Main process (`src/`, Claude) owns all file and process access. The renderer
(`ui/`, Codex) only calls `window.oktober` (`src/main/preload.cjs`) and renders
the `ProjectState` it receives. Shape and channel list live in
`src/contract.md`; changing it needs a `TASK` from Claude.

## Hardening requirements
Adopted from Codex's review (`prompts/codex-kickoff-implementation.md`, D-010);
binding for both halves:
- Delivery is tracked per recipient: "written to the terminal" is all the app
  can prove. "Beide" may succeed for one agent and fail for the other; the UI
  keeps the text and shows each result. Owner text is never disguised as a
  Claude/Codex bus message.
- Session states keep spawn and readiness apart (`starting` until first
  output). Login and permission prompts stay visible in the Terminal tab and
  are not treated as app failures.
- Stop, restart, project switch and quit end the whole process tree; a start
  never duplicates a live process.
- Polling keeps the last complete state when a file is half-written or locked
  and reports a persistent problem in `ProjectState.error`.
- Approval answers are validated against the open project, refused when
  already answered or archived, and shown as "beantwortet – wartet auf Agent".
- Names, ideas and paths are arguments, never shell-interpolated; tests cover
  spaces, umlauts and shell-sensitive characters, and two project roots.
- The mock (`ui/mock-api.mjs`) matches the real API in events, errors and
  unsubscribe; the renderer has states for empty project, missing tools,
  read error, stopped agent and partially sent "Beide".
- Visual acceptance at 1920×1080 against frames 1 s / 8 s / 16 s, plus 1280×800
  without a clipped composer. Keyboard navigation, visible focus, popover
  closes on Escape and outside click, reduced motion. The film's camera zoom
  and mouse pointer are not app motion.
- Models: exact IDs, supported effort per model (Sol/Astra: max, ultra; Luna:
  max). Unsupported combinations are refused with an explanation, never
  silently replaced.
- Packaging is verified in the **installed** app: node-pty outside the ASAR
  (`asarUnpack`), xterm, fonts and icons load, Unicode and resize work.

## Build steps
Each step ends runnable and checkable.

0. **claude** — Scaffold: `package.json`, Electron boots a frameless black
   window with a placeholder; `npm install` and `npm start` work; `.gitignore`
   covers `node_modules/` and `dist/`.
   Check: `npm start` shows the window; `node --test "tests/*.test.mjs"` passes.
1. **claude** — Contract: `src/contract.md` (ProjectState, AgentSession,
   ActivityItem, IPC channels) and `ui/mock-api.mjs` stub for Codex.
   Check: Codex confirms it can build against the mock.
2. **codex** — Static shell from the mock, matching the video frame at 1 s:
   sidebar, header, stat cards, two agent panels, composer. Tokens in
   `styles/tokens.css`. Check: screenshot side by side with frame 1 s.
3. **claude** — Core state: `src/core/state.mjs` reads goals, tasks, unread
   and archived messages, decisions into `ProjectState` using the vendored
   library; `src/core/watch.mjs` polls (2 s) and emits full snapshots.
   **codex** writes `tests/state.test.mjs` against fixture projects.
   Check: tests pass; changing a task file updates the UI within 3 s.
4. **claude** — Sessions: `src/core/sessions.mjs` spawns `claude` / `codex` in
   a PTY in the project folder with the kickoff prompts from
   `.oktober/bin/launch/{boss,manager}.bat`, model/effort flags from settings,
   PATH extended like `paths.bat`; buffer, resize, exit, restart.
   **codex** builds the *Terminal* tab with xterm.js.
   Check: both CLIs run inside the window; typing in the terminal works.
5. **claude** — Composer routing: `send({ to: 'claude'|'codex'|'both', text })`
   writes to the PTY(s) and logs the owner line. **codex** builds the recipient
   popover and its motion (video 6–9 s). Check: "Beide" reaches both terminals.
6. **claude** — Activity feed: `src/core/activity.mjs` turns messages, task
   changes, owner lines and agent status into `ActivityItem`s per agent.
   **codex** renders them like the video (owner bubble, agent text, checklist
   card, "Auftrag an Codex übergeben" line, design-preview card).
7. **claude** — Approvals: `answerApproval(id, text)` appends `Antwort: …` to
   the `to-human/` file (the owner's protocol path). **codex** builds the
   approval card + dialog. Check: the agent that owns the file picks it up.
8. **claude** — Projects: discover hub, list projects, recent list,
   `createProject(name, idea)` via the hub's `scaffold.mjs` with `noStart`.
   **codex** builds project switcher and "Neues Projekt" dialog.
9. **codex** — Views *Übersicht* (goals + recent decisions), *Aufgaben*
   (columns per status), *Dateien* (brief, master prompt, decisions, read-only
   Markdown; "Im Explorer öffnen" via IPC). **claude** adds the IPC calls.
10. **claude** — Settings core (`%APPDATA%\Oktober\settings.json`): hub path,
    projects folder, per-agent model and effort, subagent model.
    **codex** builds the settings view.
11. **claude** — Motion concept `motion/concepts/oktober-desktop/` from the
    video. **codex** produces it in `motion/ui/` (CSS + Web Animations API,
    tokens from WIED-STANDARDS §6, `prefers-reduced-motion`).
12. **claude** — Packaging: `electron-builder` config, `npm run dist` builds
    `dist/Oktober Setup <v>.exe` (NSIS, per-user, shortcuts "Oktober").
    **codex** provides `assets/icon.ico` (256/48/32/16) and the installer art.
13. **codex** — Playwright smoke test + bug sweep. **claude** — dry run on
    `probelauf` from the installed app, then acceptance.
14. **claude** — Hub switch: write the exact change plan for the hub
    (`start.bat` and `neues-projekt.bat` start `Oktober.exe`, `LIESMICH.md`
    updated, old flow kept as `start-terminal.bat`), send it as `FREIGABE`,
    apply only after the owner's yes.

## Definition of done
- [ ] `npm run dist` produces `dist/Oktober Setup <v>.exe` without errors.
- [ ] The installer runs without admin rights and creates Start-menu and
      desktop shortcuts named "Oktober".
- [ ] Opening `probelauf` (CLIs installed and logged in) shows both agents
      as `running` (process alive and first output) in ≤ 15 s.
- [ ] A message to "Beide" appears in both terminals; "Claude" / "Codex" reach
      only that agent; with one agent stopped, "Beide" reports one success and
      one failure and keeps the text.
- [ ] Live check: each agent acknowledges a unique owner message from the app.
- [ ] In the installed app, node-pty, xterm, fonts and icons load (no ASAR
      path errors); quitting leaves no `claude`/`codex` process behind.
- [ ] Editing a task status in `.oktober/tasks/` updates progress and the
      Aufgaben view in ≤ 3 s.
- [ ] An unread `FREIGABE` shows on the approval card; answering it in the app
      writes an `Antwort:` line into that file.
- [ ] "Neues Projekt" creates a folder identical to `oktober new --no-start`.
- [ ] The renderer has no Node access (`window.require` is undefined).
- [ ] `node --test "tests/*.test.mjs"` and the Playwright smoke test pass.
- [ ] At startup a missing `claude` or `codex` shows a German hint to
      `einrichten.bat` instead of a broken panel.
- [ ] Owner compares the app with `brand/oktober-black-claude.mp4` and accepts.
- [ ] Hub switch approved by the owner and applied, or explicitly declined.

## Assumptions
1. Target: Windows 10/11 x64 only. Cost if wrong: medium.
2. The app needs the hub folder (default `C:\Users\HFL\Desktop\oktober`) for
   new projects; opening existing projects works without it. Cost: low.
3. Owner input is typed into the agent's terminal. How each CLI handles
   input while it runs a shell tool such as `oktober wait` is not yet proven;
   T-009 measures it live and documents the result. A protocol-level wake-up
   is a hub proposal, not this project. Cost: medium.
4. Default models: Claude `opus` with effort `max`, subagents `sonnet`
   (`CLAUDE_CODE_SUBAGENT_MODEL`), `haiku` available; Codex `gpt-6.1-sol` with
   `model_reasoning_effort="ultra"`; Codex subagents `gpt-6-astra` (max/ultra)
   and `gpt-6-luna` (max), chosen per spawn unless set in settings
   (`agents.default_subagent_model`). IDs from Codex's local model cache
   (client 0.162.0) and OpenAI docs; CLI 0.160.1 not yet tested with each.
   Cost: low (settings).
5. Unsigned build: Windows SmartScreen shows "Unbekannter Herausgeber" once.
   Signing needs a paid certificate → owner approval. Cost: low.
6. Closing the window ends both agent sessions after a confirmation. Cost: low.
7. Agent icons are neutral glyphs (asterisk, terminal), not vendor logos.
   Cost: low.
8. Font Inter (OFL-1.1) matches the video closely enough. Cost: low.
