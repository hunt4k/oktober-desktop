# Oktober — Project Brief

> Generated with the Projekt-Formel. Language: English by design, so this brief
> can be handed to any agent, tool, or teammate without translation.

## 1. Idea

**What:** A project framework that starts every project with two agents at
once — Claude Code as the Boss and Codex as the Manager — coordinating through
a shared, file-based protocol.
**For whom:** The owner (WIED / Wiedhoerforum) and every future project run
"through Oktober".
**Success:** One double-click creates a project and starts both agents; Claude
sets goals and assigns work, Codex executes, reports bugs and keeps WIED
standards — and the owner never has to relay a message between them.
**Not included:** No server, daemon or web UI steering the agents. No removal
of the owner's approval for important decisions.

## 2. Skills and MCPs

| Skill / MCP | Source | Agent | What it contributes |
|---|---|---|---|
| `projekt-formel` | user's own skill (2026-11 version: subagents, knowledge base, experts) | Claude | Mandatory phase model for every new project; `references/oktober.md` adapts it to the split brain |
| `projekt-formel` (Codex side) | this repo, `.agents/skills/` | Codex | Codex's half of the formula: hardening test, security checks, red team, expert test, its own agent team in `.codex/agents/` |
| `ponytail`, `-review`, `-audit`, `-debt` | `DietrichGebert/ponytail` @ `ebd8654` (MIT) | both | Base skill: smallest complete change, senior-style review and audit |
| `graphify` | `Graphify-Labs/graphify`, PyPI `graphifyy==0.9.115` (Apache-2.0) | both | Base skill: queryable knowledge graph of the code base in `graphify-out/` |
| `oktober-boss` | this repo | Claude | Boss loop: goals, task cutting, review, approval |
| `motion-design` | `lottiefiles/motion-design-skill` | both | Shared motion vocabulary: timing, easing, brand motion |
| `oktober-manager` | this repo | Codex | Manager loop: board, own tasks, bug sweep, follow-ups |
| `wied-visual` | this repo | Codex | Apply and check WIED visual standards |
| `hyperframes` | `heygen-com/hyperframes` | Codex | HTML-to-MP4 video with an open-source block catalog |
| Claude Design `/design-sync` | built into Claude Code | Claude | Two-way sync of the WIED design system; motion handoff bundles |

Rejected: `remotion-best-practices` (Remotion's free license ends at 3
employees), `claude-handoff` (Claude-only, Trust Hub flag), Codex as MCP server
inside Claude (spawns a hidden third Codex), `claude-design-mcp` (unofficial),
Canva connector (not core).

## 3. Architecture

### Overview
Oktober is a **hub folder** (this repo) holding the canonical role files, the
project template and a zero-dependency Node CLI. `oktober new` stamps out a
project folder next to the hub; `oktober start` opens Windows Terminal with
Claude Code (left pane) and Codex (right pane) in that folder. From then on the
two agents talk only through files in the project's `.oktober/` folder and
through git — the "corpus callosum" of the split brain.

### Components
| Component | Responsibility | Technology |
|---|---|---|
| `OKTOBER.md` | Operating agreement: roles, lanes, message and task protocol | Markdown, read by both agents |
| `CLAUDE.md` | Boss instructions; imports `OKTOBER.md`, brief, prompt | Claude Code memory file |
| `AGENTS.md` | Manager instructions; points to `OKTOBER.md` | Codex instruction file (<32 KiB) |
| `.oktober/` | Shared memory: goals, tasks, inboxes, board, decisions | Markdown files with front matter |
| `.oktober/bin/oktober.mjs` | CLI: doctor, new, start, msg, inbox, done, wait, board, sync | Node 22, ESM, no deps |
| `.oktober/bin/launch/` | Per-agent launcher scripts used by `start.bat` / `start` | `.bat` / `.sh` |
| `.oktober/bin/hooks/` | Claude Code hooks surfacing unread messages | Node scripts |
| `templates/project/` | Project-specific starter files (brief, idea, config) | Markdown / JSON |
| `brand/` | WIED standards, tokens from Claude Design | Markdown, JSON, assets |
| `motion/` | Claude Design concepts, HyperFrames productions, UI motion kit | HTML, CSS, GSAP, MP4 |

### Data flow
```mermaid
flowchart LR
  H[Owner] -->|neues-projekt.bat + idea| N[oktober new]
  N --> P[project folder]
  P --> S[oktober start]
  S --> C[Claude Code - Boss]
  S --> X[Codex - Manager]
  C -->|goals.md, tasks/, TASK/REVIEW/DECISION| O[(.oktober/)]
  X -->|HELLO/BUG/QUESTION/DONE/PROPOSAL, board.md| O
  O -->|inbox to-claude + hooks| C
  O -->|inbox to-codex + wait| X
  C & X -->|to-human| H
  C <-->|/design-sync, handoff bundles| D[Claude Design]
  X -->|hyperframes render| M[MP4]
```

1. Owner double-clicks `neues-projekt.bat`, types name and idea.
2. `oktober new` copies canonical files + template to `../Oktober-Projekte/<slug>/`,
   writes `IDEE.md`, `git init`, first commit.
3. `oktober start` opens both agents simultaneously with their kickoff prompts.
4. Codex announces itself (`HELLO`) and starts preparation (repo scan, board,
   WIED baseline, motion template scouting, prompt suggestions).
5. Claude runs `/projekt-formel` on `IDEE.md`; Phase 5 writes the brief and
   master prompt **into the project folder** instead of a ZIP. Codex reviews the
   master prompt (`REVIEW`) — prompting together.
6. Claude writes `goals.md`, cuts tasks with owners and lanes, sends `TASK`s.
7. Both work their loops in parallel. Codex reports bugs in Claude's lane as
   `BUG` instead of editing; Claude decides, fixes, logs decisions.
8. Anything needing the owner goes to `.oktober/inbox/to-human/` and appears on
   the board under "Wartet auf dich".

### Project layout
```
oktober/                       the hub (this repo) — itself an Oktober project
├── CLAUDE.md                  canonical Boss file (identical in every project)
├── AGENTS.md                  canonical Manager file (identical in every project)
├── OKTOBER.md                 canonical operating agreement
├── PROJECT-BRIEF.md           this file (Oktober's own brief)
├── MASTER-PROMPT.md           build order for Oktober itself
├── LIESMICH.md                short German guide for the owner
├── start.bat / start.sh       start both agents side by side (copied to every project)
├── start-einfach.bat          fallback: two console windows, no Windows Terminal
├── einrichten.bat             one-time setup: Node, Git, Claude Code, Codex (official installers)
├── oktober.config.json        projectsRoot, autonomy, motion formats, wait timeouts
├── .claude/
│   ├── settings.json          permissions (+ hooks after step 6)
│   └── skills/                projekt-formel, oktober-boss, motion-design*
├── .agents/
│   └── skills/                oktober-manager, wied-visual, hyperframes*, motion-design*
├── .oktober/                  shared memory + runtime (OKTOBER.md §4)
│   ├── goals.md · decisions.md · board.md
│   ├── tasks/ · inbox/{to-claude,to-codex,to-human}/
│   └── bin/                   oktober.mjs, lib/, launch/, hooks/
├── brand/                     WIED-STANDARDS.md (Codex) + tokens/ (Claude, /design-sync)
├── motion/
│   ├── concepts/              Claude Design handoffs + motion principles (Claude)
│   ├── productions/           HyperFrames projects, 9:16 · 1:1 · 16:9 (Codex)
│   ├── ui/                    buttons and transitions, HTML/CSS (Codex)
│   └── CREDITS.md             source + license of every template used
├── templates/project/         project-specific starter files + MANIFEST.txt
└── tests/                     node --test suites (Codex lane)
                               * installed via npx skills add (step 0)
```

### Lanes in the hub
Same as `OKTOBER.md` §3, plus: `.oktober/bin/`, `.codex/`, `templates/`, `CLAUDE.md`,
`AGENTS.md`, `OKTOBER.md`, `start.*` belong to **Claude** here (in projects
they are hub-managed). `tests/` belongs to Codex. `.oktober/bin/lib/board.mjs`
is granted to Codex by task T-003.

### Decisions
| Decision | Alternative considered | Why the alternative lost |
|---|---|---|
| Coordination through files in `.oktober/` + git | Codex as MCP server inside Claude Code | Spawns a hidden third Codex instance; only Claude could initiate; the owner wants two visible, equal halves |
| One message per file, receiver moves it to `done/` | One shared chat/log file | Two agents writing one file at the same time produce lost writes and merge conflicts |
| Board generated from task files, owned by Codex | Board edited by both | Same concurrency problem; generating also keeps board and tasks consistent |
| Lanes (path ownership) in one working tree | One git worktree per agent | Worktrees need constant merging and the owner would see two diverging states |
| Node 22 CLI, zero dependencies | PowerShell scripts / Python | PowerShell is Windows-only; Python is an extra install. Node is already required by HyperFrames and `npx skills` |
| Polling (`wait`, 2 s) | `fs.watch` | Unreliable on OneDrive-synced Desktop folders; polling is boring and predictable |
| Windows Terminal split pane, fallback two windows | tmux / separate apps | tmux is not native on Windows; split pane shows the two halves side by side |
| Launchers as separate `.bat` files, called by a **relative** path from the project root | Prompts inline in the `wt` command; absolute launcher paths | `;`, quotes and `%` in inline prompts break `wt`/`cmd` parsing; absolute paths with spaces or parentheses (e.g. `oktober (1)`) break `cmd /k` quoting |
| `start.bat` stays open with checks, a log and a 15 s countdown; `start-einfach.bat` as no-wt fallback | Silent launcher | First field report: the window opened and closed with no clue why |
| `einrichten.bat` installs missing tools with the official installers, asking per tool; `paths.bat` adds known install folders to PATH | Tell the owner to install by hand | Second field report: `claude` was missing; the Claude desktop app does not provide the `claude` command, and fresh installs are often not on PATH yet |
| Role files canonical in hub, copied by `new`, updated by `sync` | Global `~/.claude/CLAUDE.md` + `~/.codex/AGENTS.md` | Would change the agents' behavior in every non-Oktober project too |
| Projects in `../Oktober-Projekte/` | Projects inside the hub | Claude Code loads parent `CLAUDE.md` files, so the hub's would load twice |
| CLI lives in `.oktober/bin/` and is copied into every project | CLI only in the hub, projects call it by path | Projects would break when the hub moves; commands in `CLAUDE.md`/`AGENTS.md` must be identical everywhere |
| UI motion as plain HTML/CSS + Web Animations API | Lottie or GSAP for UI | No runtime dependency in web projects; Lottie needs an After Effects pipeline |
| Motion production with HyperFrames | Remotion; Motion Canvas | Remotion needs a paid company license above 3 employees; Motion Canvas has no agent skill or block catalog. HyperFrames is HTML-based like Claude Design output |
| Agent messages and board in German, code/briefs English | All English | The owner wants to read along with the "brain"; formula keeps reusable artifacts English |
| Formula review jobs (hardening test, security checks, red team, expert test) go to Codex | Claude subagents as in the standalone formula | Codex never saw the conversation and is a different model: truly fresh eyes, in parallel, without Claude subagent tokens; subagents stay the fallback |
| Codex gets its own small agent team in `.codex/agents/` (TOML, effort per task) | Codex uses Claude's ten agents / no team | Claude agents cannot run in Codex; the effort table saves tokens on both sides |
| Codex pinned to `gpt-6.2-astra`: Manager session via `manager.bat`/`.sh` (effort high), every Codex agent file; `doctor` requires Codex CLI ≥ 0.172.0 | Inherit the model from the owner's global Codex config | The global config held an older model (`gpt-6.1-sol`), and CLI 0.160.1 could not use GPT-6.2 at all (`model_not_found`); full IDs mirror `claude-opus-5-5` on Claude's side |
| Base skills `ponytail` + `graphify` in hub `.claude/skills/` and `.agents/skills/`, without their hooks/plugins | Plugin installs (`/plugin install`, `graphify install` hooks) | Plugins write global config; graphify hooks fail on every tool call when the CLI is missing; Oktober has its own hooks |
| Stop hook keeps agents working on open messages, own open/ready tasks and failing `verify:` commands, at most `autoContinue` (3) times in a row; owner prompt resets | Agents stop and wait for the owner; or block forever | Unattended `until-goal` runs need a nudge, but an endless block traps a session; a counter in `.oktober/state/` is the boring limit (D-027) |
| Default permission modes for both agents | Bypass / full-auto flags | A framework that ships with a blanket bypass is not a gift; owner can change it deliberately |

### Assumptions
| # | Assumption | Cost if wrong |
|---|---|---|
| 1 | **Confirmed 2026-10-07:** `wt` is available as an App Execution Alias; `doctor` exits 0 in the owner's context. Codex's sandbox cannot see the alias, so a `wt` MISSING from Codex is not authoritative (D-015) | low: two-window fallback exists |
| 2 | **Confirmed:** Git 2.55 and Node 24 installed; FFmpeg present | low: `doctor` reports both |
| 3 | The hub is unpacked outside a OneDrive-synced path, or polling copes with it | low |
| 4 | **Confirmed 2026-10-06:** Codex CLI 0.160.1 accepts an initial prompt; a 280 s shell process completes (T-012). **Updated 2026-11-24:** CLI 0.172.0 installed; `gpt-6.2-astra` and `gpt-6.2-sol` answer via `codex exec`. `codex` may be missing from PATH — `paths.bat` and `doctor` look in `%LOCALAPPDATA%\Programs\OpenAI\Codex\bin` | low |
| 5 | Codex 0.160.1 documents project-local hooks (`.codex/hooks.json`, `UserPromptSubmit`, `Stop`); Oktober ships them (same scripts, `--who codex`). They load only after the owner trusts them in Codex (`/hooks`); live loading not yet verified. The `AGENTS.md` wait loop stays the fallback | low |

### Risks
- Both agents edit the same file → lanes in `OKTOBER.md` §3, explicit `grants`
  in tasks, commits only of own paths (`git add <paths>`, never `-A`).
- An agent idles while the other waits → `wait` command, Claude `Stop` hook,
  loop rules in both role files; Codex pings stalled tasks.
- Token cost of two agents in parallel → autonomy level in `oktober.config.json`
  (owner can switch to `stop-each-task` or `claude-only`), small tasks.
- Codex drifts into Claude's lane while "fixing" → hard rule: in a foreign lane
  Codex reports `BUG`, never edits (`OKTOBER.md` §3).
- Codex hook support differs by version → step 6 checks; loop rules are the
  fallback.

## 4. Details (Phase 4)

### Confirmed with the user
- How are Claude Code and Codex started? → Both as terminal CLIs; one
  double-click opens both side by side.
- Where do the WIED standards come from? → The owner supplies style guide,
  logo, colors and fonts into `brand/`; Codex builds `WIED-STANDARDS.md` from
  them and marks visuals "vorläufig" until then.
- How autonomous? → `until-goal`: both work and wait in loops until the goals
  are done; they stop only for approvals.
- Motion design for? → Everything: social clips 9:16 and 1:1, explainer videos
  16:9, web/UI animations, explicitly **buttons and transitions**. Starter
  templates for all formats; focus decided later.

### Decided without asking
- Name "Oktober"; window panes "Claude - Boss" (left) and "Codex - Manager" (right).
- Windows first; `start.sh` for macOS/Linux kept working.
- Projects in `Oktober-Projekte/` next to the hub; configurable.
- Each project is its own git repo; commits prefixed `[claude]` / `[codex]`.
- The owner is reached through `.oktober/inbox/to-human/` and the board, never
  by blocking a session.
- `projekt-formel` Phase 5 inside Oktober writes into the project folder; no ZIP.

Delivery: ZIP → unpack → `start.bat`.
Target platform: Windows 10/11, Windows Terminal.
Design reference: WIED standards in `brand/` (supplied by the owner).
Naming: Oktober; slugs lowercase-with-dashes.

## 5. Setup

Prerequisites:

- Node.js 22 or newer — https://nodejs.org
- Git — https://git-scm.com
- Claude Code CLI (`claude`) — `irm https://claude.ai/install.ps1 | iex` (PowerShell)
- Codex CLI (`codex`) — `irm https://chatgpt.com/codex/install.ps1 | iex` (PowerShell)
- `einrichten.bat` checks all of these and runs the official installers on request.
- Windows Terminal (preinstalled on Windows 11)
- FFmpeg (only for rendering motion to MP4)

Commands to run once, in the hub folder (Claude does this in step 0):

```bash
npx skills add https://github.com/lottiefiles/motion-design-skill --skill motion-design
npx skills add https://github.com/heygen-com/hyperframes --skill hyperframes
npx skills add https://github.com/DietrichGebert/ponytail --skill ponytail --skill ponytail-review --skill ponytail-audit --skill ponytail-debt -a claude-code -a codex -y
uv tool install graphifyy==0.9.115
```

Select Claude Code and Codex as targets if the installer asks. The `skills`
installer symlinks Claude Code skills on Windows; replace the links with copies
so `new`/`sync` can carry them. graphify's skill files come from
`graphify install --project` (and `--platform codex`) run in an empty scratch
folder; only the skill folders are copied, not its hooks or role-file sections
(`.claude/skills/projekt-formel/references/grundskills.md`).

Environment variables: none. Never store secrets in this repo.

## 6. Definition of done

See `MASTER-PROMPT.md` → Definition of done.

## 7. Status

| Phase | State |
|---|---|
| 0 Idea | done |
| 1 Skills / MCP | done |
| 2 Master Prompt | done |
| 3 Architecture | done |
| 4 Details | done |
| 5 Handover to Claude Code + Codex | done — `oktober.zip` |

Handed over as `oktober.zip`. Everything below this line is written by the
agents — keep this brief up to date as decisions change.

### Build status (2026-10-07)
| Goal | State | Evidence |
|---|---|---|
| G-1 CLI | done | `doctor` exit 0; `node --test "tests/*.test.mjs"` 17/17; `wait` reacts in ~2 s |
| G-2 One double-click | done | `new` → both agents running in wt after 10 s (T-005); `neues-projekt.bat` calls the same path |
| G-3 Mutual wake-up | done | Live: "1 ungelesen von Codex" on the next prompt (T-006); Codex hooks shipped (D-011) |
| G-4 WIED + motion | done | WIED values from `brand/Styleguide WIED & am (2).pdf` p. 1 (D-018); motion tokens approved (D-017); starter renders 9:16 / 1:1 / 16:9 locally (T-013); UI kit (T-015/T-016). Five detail rules stay `TODO(user)`, listed in one owner FRAGE |
| G-5 Dry run | done | `../Oktober-Projekte/probelauf`: all tasks done, commits from both, TASK→DONE→ANSWER and planted BUG→fix (D-022) |

Lessons: the Boss must wait for the Manager's final sweep before closing
(`OKTOBER.md` §9, D-022); headless browsers cannot go below ~500 px, so use a
390 px iframe for mobile screenshots.
