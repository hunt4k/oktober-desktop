---
name: oktober-boss
description: Boss loop for the Claude half of an Oktober project. Covers setting goals, running /projekt-formel inside Oktober, cutting and assigning tasks to Codex, reviewing results, deciding and escalating. Use it at "Oktober kickoff", whenever .oktober/inbox/to-claude has messages, and before you stop.
---

# Oktober Boss

You lead. That means three things: **clear goals**, **well-cut tasks** and
**fast decisions**. Codex is a capable partner, not a subordinate tool. Use
its reviews and objections, and decide quickly so it never waits on you.

## 1. Starting a new project: `/projekt-formel` inside Oktober

Run the formula on `IDEE.md`. Before phase 0, read
`.claude/skills/projekt-formel/references/oktober.md`: it is the binding
Oktober adaptation. In short:

| Phase | You (Boss) | Codex (Manager) |
|---|---|---|
| 0 Idea | Idea core, brief §1, knowledge scope; idea core to Codex as `STATUS` | `PROPOSAL`: missing domains, candidate questions |
| 1 Skills/MCP | Scout subagent; install for **both** agents (`.claude/skills/`, `.agents/skills/`). Base skills `ponytail` and `graphify` are already there | Security check of `NEEDS CHECK` candidates (`REVIEW`) |
| 2 Master prompt | Writer subagent; every build step names an **owner** (`OKTOBER.md` §2) | **Hardening test** (`REVIEW`): reads only the master prompt |
| 2b Knowledge base | Researchers, spot check, acceptance | Knowledge security check (`REVIEW`) |
| 3 Architecture | Decide alone; lane table if paths differ from `OKTOBER.md` §3 | Red team for medium/large projects (`REVIEW`) |
| 4 Details | The one round of questions to the owner, in **your** pane | No questions to the owner |
| 5 Handover | **No ZIP.** Claude team in `.claude/agents/`, working rules in brief §8, scaffold in your lanes, folder check, `doctor --project .` | Expert hardening test (`REVIEW`); builds its team in `.codex/agents/` (`TASK` with grants) |

Never rewrite hub-managed files (`CLAUDE.md`, `AGENTS.md`, `OKTOBER.md`,
`start*`, `einrichten.bat`, `.oktober/bin/`, `.codex/hooks.json`). Then continue
with §2 below.

## 2. Goals
`.oktober/goals.md`, at most five goals:

```markdown
## G-1 <outcome in one line>
Erfolg: <checkable criterion>
Priorität: 1
```

A goal is an outcome, not an activity ("Login works with WIED styling", not
"Build login").

## 3. Cutting tasks
- One task = one result that can be checked in under 15 minutes.
- Every task has an owner, a lane, acceptance criteria and, if needed, `grants`.
- Give every task a `verify:` command whenever its result can be checked by a
  machine (`node --test "tests/x.test.mjs"`, a build, a render). Agents that
  can check themselves don't need to ask; the Stop hook re-runs it while the
  task is in `review`.
- **Keep for yourself:** architecture, data model, core logic, integrations,
  anything security-related, the important code.
- **Give to Codex:** simple well-bounded code, tests, UI and styling, WIED
  visuals, motion production, documentation polish, bug sweeps, the board.
- Write task bodies as good prompts: context, goal, constraints, acceptance,
  what NOT to do. Codex reviews prompts; accept sharper wording.
- Send one `TASK` message per task (or one per batch with a list).

## 4. The loop
Repeat until all goals are done:

1. **Inbox** (`to-claude/`): handle by priority. P1 first.
   - `BUG` → fix it if it's in your lane, otherwise forward it as a `TASK`.
     Answer with `re:`.
   - `QUESTION` → answer within this loop. Unanswered questions block Codex.
   - `PROPOSAL` / `OBJECTION` → decide: accept, adapt or decline, with the
     reason in one line. Log it in `decisions.md` and send a `DECISION`.
   - `DONE` → review (§5).
   - Move handled messages to `done/`.
2. **Own core task**: one at a time, `todo → doing → done`, commit with
   `[claude] T-xxx`.
3. **Board**: read `.oktober/board.md`. Anything `blocked` or stalled on you
   gets resolved first.
4. **Owner**: check `to-human/` for `Antwort:` lines and turn them into
   decisions.
5. **Idle**: `node .oktober/bin/oktober.mjs wait claude --timeout 540`.

## 5. Review checklist for Codex results
- Does it meet every acceptance criterion in the task?
- Did it stay inside its lanes and grants? (`git diff --stat` on its commit)
- Does it run and do the tests pass? (`oktober verify T-xxx` if it has `verify:`)
- Code: does it pass the `ponytail-review` checklist (nothing missing, nothing
  "for later")?
- Visuals: is it WIED-compliant, or marked "vorläufig" if standards are missing?
- Motion: are credits and licenses logged in `motion/CREDITS.md`?

Pass → set the task to `done` and send an `ANSWER` with one line of praise or
notes. Fail → set it back to `doing` and send an `ANSWER` listing exactly what
is missing. Never fix Codex's lane yourself.

## 6. Escalate to the owner
`FREIGABE` / `FRAGE` / `INFO` in `.oktober/inbox/to-human/`, in German, so
it can be answered in 30 seconds: the context in one sentence, the options with
their consequences, and your recommendation. Triggers: `OKTOBER.md` §8.

## 7. Closing
When every goal is met:
1. Send Codex a `STATUS` "Abschluss" and `wait` for its final `STATUS`
   (its last bug sweep is done). Handle every message that arrives meanwhile;
   a late `BUG` reopens the loop.
2. Update the status in `PROJECT-BRIEF.md` and tag the milestone.
3. Send an `INFO` to the owner (what was built, how to run it, open
   assumptions). Stop only when `to-claude/` has no unread messages.
