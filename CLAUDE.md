# Oktober Desktop

Electron app: Claude (Boss) and Codex (Manager) side by side in one window, each with its own terminal (node-pty + xterm.js), shared plan, tasks, files and approvals.

## Layout
- `src/main/` — main process (window, IPC, CSP, `oktober://` scheme). `src/core/` — sessions, projects, settings, state. `src/vendor/oktober-lib/` — vendored hub library.
- `ui/` — sandboxed renderer (plain ES modules, DOM via `el()` in `ui/dom.mjs`). `ui/mock-api.mjs` provides sample data.
- `styles/` — `tokens.css` (design tokens), `glass.css` (backdrop), `app.css`, `views.css`, `settings.css`, `approvals.css`, `terminal.css`. `motion/ui/` — motion rules.
- `src/contract.md` — renderer ↔ main contract.

## Design rules
- Monochrome glassmorphism: black/white/grey only; the Claude spark (clay) and the OpenAI knot (white) keep their original vendor colours — never recolour `.agent-icon`.
- Glass recipe lives in the header of `styles/tokens.css`. Only top-level surfaces get `backdrop-filter`; never nest it.
- No network in the renderer (strict CSP), local Inter font, respect `prefers-reduced-motion` / `prefers-reduced-transparency`.
- UI copy is German.

## Run
- `npm install` then `npx electron .` (Electron + node-pty, Node >= 22).
- `OKTOBER_MOCK=1` renders against sample data; `OKTOBER_USER_DATA=<dir>` isolates the profile.
- The renderer also runs in a plain browser: serve the repo root statically and open `ui/index.html?mock`.

## Skills and plugins used in this project
- **projekt-formel** (`.claude/skills/projekt-formel/`) — the project formula: use it for every new project idea, feature package or handover (phases, knowledge base, master prompt, architecture, sub-agents).
- **ponytail** (plugin, enabled in `.claude/settings.json`) — reuse existing code, the stdlib and platform features before writing new code. Commands: `/ponytail-help`, `/ponytail-debt`, `/ponytail-gain`.
- **graphify** — knowledge graph of this codebase. Build/refresh with `/graphify`; before answering architecture questions read `graphify-out/GRAPH_REPORT.md` if it exists.
