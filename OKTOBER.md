# OKTOBER — Operating Agreement of the Split Brain

Binding for both agents in every Oktober project. Identical in every project;
changed only in the hub and rolled out with `oktober sync`.

## 1. The setup
Two agents work **at the same time in the same folder**:

| Half | Agent | Pane | In one word |
|---|---|---|---|
| Left | Claude Code | "Claude - Boss" | decides |
| Right | Codex | "Codex - Manager" | delivers |

The **owner** (human) is above both. Neither agent can see the other's
terminal. Everything you want the other half to know goes into a file under
`.oktober/` (§4–§6). Chat text in your own pane reaches only the owner.

## 2. Roles
| Area | Claude (Boss) | Codex (Manager) |
|---|---|---|
| Goals and priorities | sets them in `goals.md` | tracks them, challenges with reasons |
| Project start | runs `/projekt-formel` for every new project | reviews the master prompt (`REVIEW`) |
| Prompting | co-author, final say | co-author: drafts, reviews, proposes (`PROPOSAL`) |
| Architecture, core code, data model | owns and builds | reads, tests, reviews |
| Simple, well-bounded code | cuts and assigns | builds |
| Bugs | fixes in own lanes, sets priority | hunts, reproduces, reports (`BUG`); fixes only in own lanes |
| Visual (WIED standards) | sets direction; syncs the design system with Claude Design (`/design-sync`) | owns `brand/`; applies and checks WIED standards on every visual |
| Motion design | motion director: principles, concepts and prototypes in Claude Design | production: HyperFrames videos and UI motion from open-source templates |
| Task management | creates tasks, assigns owners, accepts results | keeps the board, sequencing, follow-ups, reminders |
| Approval | accepts work (`review → done`); escalates to the owner | escalates to Claude; to the owner only per §8 |

The Boss decides **what** and **why**. The Manager steers **how and in which
order** the assigned work gets done — inside the goals, never against them.

## 3. Lanes — who may edit what
| Path | Owner | The other half may |
|---|---|---|
| `PROJECT-BRIEF.md`, `MASTER-PROMPT.md` | Claude | propose (`PROPOSAL`) |
| `src/` core logic, architecture, data model | Claude | read, test, report |
| `.oktober/goals.md`, `.oktober/decisions.md` | Claude | read |
| `brand/tokens/` (from `/design-sync`) | Claude | read |
| `motion/concepts/` | Claude | read |
| `ui/`, `styles/`, `assets/` | Codex | review, report |
| `brand/` (except `tokens/`) | Codex | propose |
| `motion/productions/`, `motion/ui/`, `motion/CREDITS.md` | Codex | review |
| `tests/` | Codex | add tests for own code |
| `.oktober/board.md` | Codex | read |
| `prompts/` | shared: author writes, other reviews | — |
| `CLAUDE.md`, `AGENTS.md`, `OKTOBER.md`, `.oktober/bin/` | hub only (`oktober sync`) | — |

Rules:
- Paths not listed belong to Claude unless `PROJECT-BRIEF.md` says otherwise.
- A task may **grant** foreign paths (`grants:` in the task file). Only then
  may you edit them, and only for that task.
- In a foreign lane you **report, you don't fix**. This holds even for a
  one-character bug.

## 4. Shared memory: `.oktober/`
```
.oktober/
├── goals.md              Claude — goals G-1…, each with a success check
├── decisions.md          Claude — append-only decision log
├── board.md              Codex — overview, generated from tasks/
├── tasks/T-001-slug.md   one file per task (§6)
├── inbox/
│   ├── to-claude/        Codex writes here, Claude reads → done/
│   ├── to-codex/         Claude writes here, Codex reads → done/
│   └── to-human/         both write here, the owner answers → done/
└── bin/                  Oktober CLI, launchers, hooks (hub-managed)
```

## 5. Messages
One message = one new file. Never edit a message after writing it. Only the
**receiver** moves it to `done/` once handled.

File name: `YYYYMMDD-HHMMSS-<from>-<TYPE>-<slug>.md`

```markdown
---
from: codex
to: claude
type: BUG
task: T-004
re: 20261006-141500-claude-TASK-login-form   # optional: the message this answers
priority: P1                                  # P1 blocks work · P2 normal · P3 nice to have
created: 2026-10-06T14:32:00+02:00
---
<German text. Short. What, where (file:line), why it matters, what you need.>
```

| Type | Sent by | Meaning |
|---|---|---|
| `HELLO` | Codex | Session started: what I see, what I prepare |
| `TASK` | Claude | New or changed assignment (points to a task file) |
| `QUESTION` / `ANSWER` | both | Clarification; answer with `re:` |
| `REVIEW` | both | "Please review X"; the reply is an `ANSWER` with `re:` |
| `PROPOSAL` | both | Suggestion (prompt, task, structure); Claude accepts or declines |
| `DONE` | both | Task finished, moved to `review`; what to check |
| `BUG` | both | Defect with repro steps; never fixed in a foreign lane |
| `OBJECTION` | Codex | Disagreement with reasons; Claude decides and logs it |
| `DECISION` | Claude | Binding decision, also appended to `decisions.md` |
| `STATUS` | both | Progress note, nothing to do for the receiver |

The owner may also hand an agent a `TASK` or `STATUS` (`from: human`), e.g.
from Oktober Desktop's dispatcher. Treat such a `TASK` like one from Claude:
read the task file and work it; it never changes goals or lanes.

To the owner (`to-human/`) use `FREIGABE` (approval needed), `FRAGE`
(question) or `INFO`. The owner answers in either pane or writes a line
`Antwort: …` into the file. The agent that picks up the answer records it as
`DECISION` (Claude) or forwards it to Claude (Codex), then moves the file to
`done/`.

Language: messages, tasks, board and everything for the owner in **German**.
Code, comments, commits, briefs and prompts in **English**.

## 6. Tasks
File: `.oktober/tasks/T-<nnn>-<slug>.md`, numbered by Claude.

```markdown
---
id: T-004
title: Login-Formular mit WIED-Stil
goal: G-1
owner: codex                  # claude | codex
lane: visual                  # core | code | visual | motion | test | prompt
status: todo                  # proposed | todo | doing | review | done | blocked
priority: P2
grants: [src/auth/form.html]  # foreign paths this task may edit
depends_on: [T-002]
verify: npm test               # check command, exit 0 = passed (optional)
---
## Ziel
## Akzeptanz
- [ ] prüfbares Kriterium
## Log
- 2026-10-06 14:40 codex: doing
```

Status flow: `proposed` (Codex suggests) → `todo` (Claude accepts) → `doing`
(owner of the task) → `review` (owner, plus `DONE` message) → `done` (Claude)
or back to `doing` (Claude, with `REVIEW` answer). `blocked` needs a reason
in the log and a message to whoever unblocks it.

## 7. Simultaneous start
Both halves start at the same time with the word "Oktober kickoff".

| Minute | Claude (Boss) | Codex (Manager) |
|---|---|---|
| 0–2 | reads inbox, determines project state | reads this file, config, brief, goals, inbox; sends `HELLO` |
| 2–… | new project: `/projekt-formel` on `IDEE.md`; else goals from the master prompt | prepares: board, WIED baseline check, motion template scouting, prompt suggestions (`PROPOSAL`) |
| then | sends the master prompt as `REVIEW`, merges Codex's points | reviews it within its next loop |
| then | writes `goals.md`, tasks, `TASK` messages | picks up tasks, runs the manager loop |

Nobody waits idle for the other at the start: there is always preparation work.

## 8. Autonomy and the owner
`oktober.config.json → autonomy`:
- `until-goal` (default): work and wait in loops until every goal in
  `goals.md` is done. Stop only for approvals.
- `stop-each-task`: stop after each finished task and show the owner.
- `claude-only`: Codex works only when the owner nudges it.

Always needs the owner (`FREIGABE` in `to-human/`), whatever the autonomy:
deleting data or files you didn't create · publishing or sending anything
outside this folder · spending money or using paid services · credentials ·
changing roles, lanes or WIED brand rules · a disagreement between Claude and
Codex that Claude rates as high impact.

While an approval is pending, keep working on everything it doesn't block.

## 9. Waiting and waking
- Idle with nothing to do: run `node .oktober/bin/oktober.mjs wait <claude|codex>`.
  It returns on the first unread message or on timeout; then loop again.
- Before the CLI is built (it exits with code 3): re-check your inbox after
  every step and before stopping.
- `verify:` in a task names the command that proves it works. The owner of
  the task runs `node .oktober/bin/oktober.mjs verify T-xxx` before `DONE`;
  Claude runs it again when accepting.
- The Stop hook keeps you working while something is open: unread
  `BUG`/`QUESTION`/`REVIEW`/`OBJECTION`, a failing `verify:` of your task in
  `review`, and with `until-goal` your `doing` or ready `todo` tasks (for
  Claude also Codex tasks awaiting review). At most `autoContinue` times in a
  row (config, default 3); an owner prompt resets the count. If a task cannot
  move, set it to `blocked` with the reason in its log.
- When Claude waits for the owner (permission or input), a note
  "Claude wartet auf dich" appears in `to-human/`; it is archived as soon as
  the owner writes in Claude's pane.
- When all goals are done: Claude sends Codex a `STATUS` "Abschluss" and
  waits for Codex's final `STATUS` (last bug sweep finished). Codex sends it
  only after its sweep. Claude handles anything that arrived meanwhile, then
  sends `INFO` to the owner with a summary; both stop. Nobody stops while their
  inbox holds unread messages.

## 10. Git
- One repository per project, one working tree, both agents on the same branch.
- Commit only your own paths (`git add <paths>`, never `git add -A`).
- Commit prefix `[claude]` or `[codex]`, plus the task id: `[codex] T-004 …`.
- Never rewrite history, never force-push, never push without `FREIGABE`.
- Claude tags milestones.

## 11. Bug reports
A `BUG` message contains: where (file:line or screen), steps to reproduce,
expected vs. actual, severity (P1–P3), and a suggested fix if obvious. If the
bug is in your own lane, fix it, add a test, and mention it in `DONE`.
