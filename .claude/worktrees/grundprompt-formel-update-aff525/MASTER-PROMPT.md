# Oktober — Master Prompt

## Role
You are one half of a split brain. Oktober is a project framework in which
every project is built by **two agents working at the same time in the same
folder**: Claude Code (the **Boss**: goals, leadership, core code) and Codex
(the **Manager**: coordination, visual standards, simple code, bug hunting,
motion production). The human owner sits above both. The full operating
agreement is in `OKTOBER.md`; read it before anything else.

This first Oktober project is **Oktober itself**: the two of you build the
tooling that will start and run every future Oktober project.

## Goal
A Windows-first toolkit that creates a new Oktober project with one
double-click, starts Claude Code and Codex side by side in it, and lets the two
coordinate through files without the human relaying messages.

Success means: double-clicking `neues-projekt.bat`, typing a project name and a
one-line idea, results in a new project folder in which both agents are running
within 30 seconds — and in the dry run (build step 8) Codex completes a task
assigned by Claude and reports back, with no human relaying a message.

## Scope
In scope:
- The `oktober` CLI (`.oktober/bin/oktober.mjs`): `doctor`, `new`, `start`,
  `msg`, `inbox`, `done`, `wait`, `board`, `sync`. It lives inside `.oktober/`
  so that `new` can copy it into every project and all commands are identical
  everywhere.
- The canonical role files (`OKTOBER.md`, `CLAUDE.md`, `AGENTS.md`) and the
  project template (`templates/project/`) that `oktober new` copies.
- Claude Code hooks that surface unread messages from Codex.
- A motion starter: Claude Design handoff convention, a HyperFrames workspace
  with WIED presets (9:16, 1:1, 16:9) and a UI motion kit (buttons,
  transitions).
- `brand/WIED-STANDARDS.md` as the single source of WIED visual rules.

Out of scope:
- Any server, daemon, database or web UI. Coordination is files plus git.
- Running Claude or Codex headless in the background. Both run as visible,
  interactive sessions.
- Changing the user's global config (`~/.claude`, `~/.codex`). Everything is
  project-scoped.
- Building actual WIED marketing content. Only the starter and presets.

## Inputs
- `OKTOBER.md` — roles, lanes, message and task protocol (settled).
- `PROJECT-BRIEF.md` — architecture, decisions, assumptions.
- `.oktober/` — the shared memory, already laid out with empty templates.
- `brand/` — the user will drop WIED style guide material here (see
  `brand/README.md`).
- `.claude/skills/projekt-formel/` — the user's mandatory project formula.
- Scaffold files with header comments describing what belongs in them.
- Working launchers: `einrichten.bat` (one-time setup with the official
  installers), `start.bat` (Windows Terminal, two panes), `start-einfach.bat`
  (two console windows), `.oktober/bin/launch/paths.bat` (adds the usual install
  folders to PATH), `start.sh`, `.oktober/bin/launch/*`. Already
  functional; they started this session. `start.bat` logs to
  `.oktober/start.log`.

## Stack and constraints
- Node.js 22 or newer (tested on 24), plain ES modules, **zero npm dependencies** for the CLI
  (`node:fs`, `node:path`, `node:child_process`, `node:test`).
- Primary target: Windows 10/11 with Windows Terminal; `start.sh` must keep
  working on macOS/Linux, but Windows decides any trade-off.
- Paths may contain spaces and umlauts (e.g. `C:\Users\Max\Meine Projekte\Hörtest`). Quote
  everything; never build shell strings by concatenation.
- `.bat` files: CRLF line endings, ASCII only (no umlauts, no en dashes).
- Polling, not `fs.watch` (the folder may be synced by OneDrive).
- No permission bypass flags for either agent, anywhere.

## Skills and tools to use
- `projekt-formel` (Claude) — mandatory for every new Oktober project.
  Already in `.claude/skills/projekt-formel/`.
- `motion-design` (Claude and Codex) — shared motion vocabulary.
  Install: `npx skills add https://github.com/lottiefiles/motion-design-skill --skill motion-design`
- `hyperframes` (Codex) — HTML-to-MP4 video with an open-source block catalog.
  Install: `npx skills add https://github.com/heygen-com/hyperframes --skill hyperframes`
- `oktober-boss` (Claude, `.claude/skills/`) and `oktober-manager`,
  `wied-visual` (Codex, `.agents/skills/`) — the project's own role skills.
- Claude Design via `/design-sync` (Claude only) — two-way sync of the WIED
  design system; motion concepts arrive as Claude Design handoff bundles.

## Build steps
Each step names its owner. Steps with different owners run **in parallel**.
After each step the stated command must succeed.

0. **Handshake** — both, first five minutes.
   If the hub has no first commit yet, Claude makes it (`[claude] initial
   scaffold`). Codex sends a `HELLO` message (`.oktober/inbox/to-claude/`) with a repo scan
   and anything unclear in this prompt. Claude writes `.oktober/goals.md` from
   this prompt, creates one task file per step below in `.oktober/tasks/` and
   sends Codex its `TASK` messages plus this prompt as `REVIEW`. Claude also installs the two external
   skills from `PROJECT-BRIEF.md` §5 for both agents (check
   `npx skills add --help` for non-interactive flags first; if the installer
   cannot run, put the commands into `.oktober/inbox/to-human/`).
   Check: `dir .oktober\tasks` lists one task per build step plus split sub-tasks (T-001 … T-015); Codex has acknowledged;
   `.claude/skills/motion-design/` and `.agents/skills/hyperframes/` exist.

1. **CLI skeleton + doctor** — Claude.
   `node .oktober/bin/oktober.mjs doctor` reports node, git, claude, codex, wt
   (required) and ffmpeg (optional), each OK / MISSING with an install hint, and
   exits non-zero if a required tool is missing.
   Parallel — Codex: fill `brand/WIED-STANDARDS.md` from whatever the owner
   has put into `brand/`. Every value not backed by owner material stays a
   `TODO(user)` marker, and one `FRAGE` in `.oktober/inbox/to-human/` lists
   exactly what is missing. Codex also reviews this prompt and sends `ANSWER`
   to Claude's `REVIEW`.

2. **Message bus** — Claude builds, Codex tests.
   `msg <to> <TYPE> "<title>" [--task T-xxx] [--body-file f]`, `inbox <who>`,
   `done <who> <id>`, `wait <who> [--timeout s]`. Format exactly as
   `OKTOBER.md` §5. `wait` polls every 2 s and returns on the first unread
   message or on timeout (exit code 2).
   Codex writes `tests/bus.test.mjs`.
   Check: `node --test "tests/*.test.mjs"` passes and runs real assertions
   (a file with no tests does not count).

3. **Board** — Codex builds (task grants `.oktober/bin/lib/board.mjs`), Claude reviews.
   `board` regenerates `.oktober/board.md` from `.oktober/tasks/*.md`:
   columns per status, a "Wartet auf dich" section from
   `.oktober/inbox/to-human/`, and per-agent open counts.
   Check: `node .oktober/bin/oktober.mjs board` rewrites the file; tests use
   fixture tasks for every status (including `proposed`) and unread owner
   messages, and assert ignored `_` files, per-agent counts, latest-ten order
   and stall markers; the board never mutates task files.

4. **New project** — Claude.
   `new "<Name>" [--idea "<text>"] [--dir <path>] [--no-start]` creates
   `<projectsRoot>/<slug>/` (default: `../Oktober-Projekte/` next to this hub,
   set in `oktober.config.json`). It copies from the hub: `CLAUDE.md`,
   `AGENTS.md`, `OKTOBER.md`, `start.bat`, `start-einfach.bat`, `einrichten.bat`,
   `start.sh`, `.gitattributes`,
   `.oktober/bin/`, `.claude/` and `.agents/` (skills and settings), and `brand/`
   (`sync` updates `brand/` only with `--brand`); then everything in
   `templates/project/` (fresh `.oktober/` memory, placeholder brief and master
   prompt, project config). It writes `IDEE.md`, runs `git init` with a first
   commit, and asks for the idea interactively when `--idea` is missing.
   `sync [path|--all]` re-copies the hub-managed files into existing projects
   without touching their memory, brief or code. `new` refuses an existing
   non-empty target and validates all destinations before copying; it works
   without a global git identity. Test paths with spaces, umlauts and
   parentheses.
   Check: `node .oktober/bin/oktober.mjs new "Probe" --idea "test" --no-start`
   creates a project that `doctor --project <path>` validates (`--project`
   checks that every path listed in `templates/project/MANIFEST.txt` exists).

5. **Start** — Claude.
   `start [path]` runs that project's own `start.bat` (Windows) or `start.sh`
   (macOS/Linux): the launchers already work and must not be rewritten, only
   fixed if they fail. Then create `neues-projekt.bat` in the hub (ASCII, CRLF):
   asks for name and idea, calls `new`, then `start`.
   Check: `neues-projekt.bat` opens both agents in the new folder, left
   "Claude - Boss", right "Codex - Manager". The 30-second budget runs from
   confirming name and idea until both panes show their kickoff prompt; record
   the measured time and any login prompts in the task log.

6. **Wake-up hooks** — Claude; Codex verifies.
   Claude Code: a `UserPromptSubmit` hook that prints the count and titles of
   unread messages in `to-claude/`, and a `Stop` hook that blocks stopping once
   while unread `BUG`/`QUESTION`/`REVIEW`/`OBJECTION` messages exist (respect
   `stop_hook_active` to avoid loops). Register both in `.claude/settings.json`
   with the scripts in `.oktober/bin/hooks/`. Codex: check whether the
   installed Codex supports hooks (`codex --help`, docs); if yes, propose the
   equivalent; if not, rely on the loop in `AGENTS.md` and note it in
   `PROJECT-BRIEF.md` via `PROPOSAL`.
   Check: a test message makes the next Claude prompt show "1 ungelesen".
   Both hook scripts are tested as subprocesses with JSON stdin (empty inbox,
   archived messages, `stop_hook_active`, malformed input) and never fail the
   session; one live prompt proves the registration.

7. **Motion starter** — Codex builds production, Claude builds direction.
   Codex: `motion/productions/_starter/`, a HyperFrames project with three WIED
   compositions (9:16 1080×1920, 1:1 1080×1080, 16:9 1920×1080 with captions)
   built from catalog blocks (`npx hyperframes add …`), reading colors and fonts
   from `brand/`. Also `motion/ui/`: a single HTML page showing WIED buttons
   (hover, press, focus, loading, disabled) and transitions (fade, slide, wipe,
   section reveal) in plain HTML/CSS + Web Animations API, driven by the motion
   tokens in `brand/WIED-STANDARDS.md`. Every external template goes into
   `motion/CREDITS.md` with source, pinned revision and license (MIT,
   Apache-2.0, BSD, ISC, CC0 only), including fonts, assets and runtimes the
   block pulls in. Render locally only; cloud rendering needs a `FREIGABE`.
   Local starter rendering is already authorized (D-014); brand approvals stay
   separate. Outputs without owner-sourced WIED values are "vorläufig": they
   prove the pipeline, not final WIED acceptance, and every composition labels
   fallback colors, typography and motion visibly as "vorläufig". Every
   unsourced brand rule keeps its `TODO(user)` marker and a matching entry in
   the owner's inbox checklist.
   Claude: `motion/concepts/MOTION-PRINCIPLES.md` (character, durations,
   easings, do/don't, as the director's brief), and `motion/concepts/README.md`
   (how a Claude Design handoff bundle lands in `motion/concepts/<id>/` and
   becomes a Codex `TASK`).
   Check: the starter's documented render-all command (three local
   `npx hyperframes render` calls) produces three MP4s with correct dimensions;
   `motion/ui/index.html` opens in a browser and every state is visible.

8. **Dry run** — both.
   `neues-projekt.bat` → project "Probelauf" → Claude runs `/projekt-formel` on
   a tiny idea, assigns one simple code task and one visual task to Codex →
   Codex completes both, finds one planted bug in Claude's lane and reports it as
   `BUG` without editing that file → Claude fixes it and closes the tasks.
   Both agents run **inside Probelauf** with its own instructions; the hub
   agents only inspect it and never act as a third agent there.
   Check: `board.md` of "Probelauf" shows all tasks `done`; the git log shows
   commits prefixed `[claude]` and `[codex]`; the inbox `done/` folders keep the
   evidence chain TASK → DONE → ANSWER and the planted BUG → fix.

## Definition of done
- [ ] Double-clicking `start.bat` in the hub opens both agents side by side,
      each starting its kickoff without further input.
- [ ] `node .oktober/bin/oktober.mjs doctor` exits 0 on the user's machine.
- [ ] `neues-projekt.bat` creates a project outside the hub folder and starts
      both agents in it within 30 seconds.
- [ ] `node --test "tests/*.test.mjs"` passes.
- [ ] `wait` returns within 5 seconds after a message is written.
- [ ] The Claude Code hooks show unread Codex messages on the next prompt.
- [ ] The motion starter renders 9:16, 1:1 and 16:9 MP4s in WIED colors, and
      `motion/ui/index.html` shows all button states and transitions.
- [ ] `brand/WIED-STANDARDS.md` contains no `TODO(user)` markers, or each
      remaining one is listed in `.oktober/inbox/to-human/`.
- [ ] The dry run "Probelauf" ends with every task `done` and commits from
      both agents.
- [ ] `PROJECT-BRIEF.md` §7 Status is updated and the `Assumptions` list
      reflects reality.

## Assumptions
1. Windows Terminal (`wt`) is available; otherwise the launchers open two
   console windows.
2. Git and Node 22+ are installed; each Oktober project is its own git
   repository.
3. New projects live in `../Oktober-Projekte/` next to the hub, not inside it
   (otherwise the hub's `CLAUDE.md` would load into every project).
4. Agent-to-agent messages, tasks, the board and anything addressed to the owner
   are written in German so the owner can read along; code, briefs and prompts
   stay English.
5. Motion production uses HyperFrames (Apache-2.0) rather than Remotion, whose
   free license ends at 3 employees.
6. Both agents run with their tools' default permission modes; no bypass.
7. The installed Codex accepts an initial prompt (`codex "<prompt>"`) and allows
   a shell command of about 280 s for `wait`.

Confirmed by the owner (not assumptions): both agents run as terminal CLIs;
WIED standards are supplied by the owner into `brand/`; autonomy is
`until-goal`; motion covers social 9:16 and 1:1, explainer 16:9, and web/UI
motion including buttons and transitions.
