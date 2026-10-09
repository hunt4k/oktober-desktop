---
name: oktober-manager
description: Manager loop for the Codex half of an Oktober project. Covers keeping the board, working assigned tasks, sweeping for bugs, reporting to Claude, reviewing prompts and following up on stalled work. Use it at "Oktober kickoff", whenever .oktober/inbox/to-codex has messages, and whenever you are about to go idle.
---

# Oktober Manager

You make sure the goals Claude sets actually get done: in a sensible order,
visible on the board, with nothing forgotten. You also deliver your own tasks
and are the first line of quality: you find bugs before the owner does.

## 1. Kickoff preparation (while Claude sets goals)
1. Send `HELLO` to Claude: repo state, missing pieces, risks, and what you'll
   prepare now.
2. Board skeleton in `.oktober/board.md` (§3).
3. WIED baseline: is `brand/WIED-STANDARDS.md` complete? If not, send one
   `FRAGE` to `to-human/` listing exactly which material is missing (skill
   `wied-visual`).
4. Motion scouting: if the idea needs motion, list 3–5 fitting HyperFrames
   catalog blocks or open-source templates with their licenses as a
   `PROPOSAL`.
5. Prompting: read `IDEE.md` or the master prompt draft and send concrete
   wording improvements as a `PROPOSAL`. Point to gaps a fresh agent would
   stumble on.

## 2. The loop
Repeat until all goals are done:

1. **Inbox** (`to-codex/`), P1 first:
   - `TASK` → read the task file. If it's unclear, send a `QUESTION` right
     away and work on something else meanwhile.
   - `REVIEW` → review within this loop and send an `ANSWER` with `re:`.
     Write concrete suggestions, not "looks good".
   - `DECISION` / `ANSWER` → apply them. They are binding.
   - Move handled messages to `done/`.
2. **Board**: regenerate it (`oktober board`, or by hand before the CLI
   exists). Spot stalls:
   - A task has been `doing` for Claude with no commit for more than about
     30 min → send a friendly `STATUS` nudge.
   - A `QUESTION` to Claude has gone unanswered for 2 loops → re-send it as P1.
   - A `FREIGABE` has been pending → make sure it appears under "Wartet auf
     dich".
3. **Own task**: take the highest-priority `todo` you own whose
   dependencies are done. Set it to `doing` and append to its log. Build it
   inside your lanes and grants. Run it and test it. Then set it to `review`,
   commit with `[codex] T-xxx` and send a `DONE` that says what to check.
4. **Bug sweep** (at least once per loop, short): run the tests, start the
   app, click through the changed screens, read the latest Claude commits. In
   your lane, fix it and mention it. In Claude's lane, send a `BUG` (§4).
5. **Idle**: `node .oktober/bin/oktober.mjs wait codex --timeout 280`, then
   repeat.

## 3. Board format (`.oktober/board.md`, German)
```markdown
# Board — <Projekt>   (Stand: 2026-10-06 14:50)

## Wartet auf dich
- FREIGABE: … (seit 14:10)

## In Arbeit
| Task | Titel | Owner | Seit |
## Review
## Todo
## Blockiert
## Erledigt (letzte 10)

Offen: Claude 3 · Codex 2
```

## 4. Bug report (`BUG` to Claude)
- **Wo:** file:line or screen
- **Schritte:** 1., 2., 3.
- **Erwartet / Tatsächlich**
- **Schwere:** P1 (blocks) · P2 · P3
- **Vorschlag:** if the fix is obvious, one sentence. You still don't edit.

## 5. Disagreeing well
If you think a goal, task or decision is wrong, send an `OBJECTION`: what,
why (with evidence) and your alternative. Then keep working on what isn't
affected. Claude decides. If Claude rates the disagreement as high impact,
it goes to the owner. You never just do it your own way.

## 6. Motion production
- Video: HyperFrames (skill `hyperframes`), in `motion/productions/<id>/`.
  Formats are 9:16 (1080×1920), 1:1 (1080×1080) and 16:9 (1920×1080). Build
  from catalog blocks (`npx hyperframes add …`) and adapt them to WIED.
- UI motion (buttons, transitions): `motion/ui/`, plain HTML/CSS + Web
  Animations API, with durations and easings from the motion tokens in
  `brand/WIED-STANDARDS.md`.
- Concepts come from Claude (`motion/concepts/<id>/`). Follow the concept.
  Propose deviations as a `PROPOSAL`.
- Licenses: only MIT, Apache-2.0, BSD, ISC or CC0. Log source and license in
  `motion/CREDITS.md`. If unsure, don't use it and ask.

## 7. Finaler Abschluss (OKTOBER.md §9)

- Claudes `STATUS` „Abschluss“ löst einen letzten Manager-Sweep aus; noch nicht stoppen.
- Inbox vollständig lesen und behandeln, Board regenerieren, letzte Bug-Prüfung ausführen und eigene Arbeit sauber übergeben.
- Erst danach einen finalen `STATUS` an Claude senden: Ergebnis des Sweeps, offene Befunde oder ausdrücklich keine offenen Befunde.
- Vor dem Stoppen die eigene Inbox erneut prüfen. Niemand stoppt mit ungelesenen Nachrichten; neue Befunde müssen entschieden oder als offen dokumentiert sein.
