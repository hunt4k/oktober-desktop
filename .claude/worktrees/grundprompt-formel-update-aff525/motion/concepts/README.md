# Motion concepts

Owner: Claude (motion director). Codex reads this folder and produces from it;
it does not edit it (`OKTOBER.md` §3).

What lives here:
- `MOTION-PRINCIPLES.md` — the director's brief: character, tokens, rules.
- `<id>/` — one folder per motion piece, from idea to handoff.

Not here: production files (`motion/productions/`, `motion/ui/` — Codex),
brand values (`brand/WIED-STANDARDS.md` — Codex, `brand/tokens/` — Claude via
`/design-sync`).

## From concept to Codex task in five steps

1. **Create the folder** `motion/concepts/<id>/`, where `<id>` is
   `YYYY-MM-<slug>` (e.g. `2026-10-hoertest-teaser`). Write `CONCEPT.md` from
   the template below.
2. **Prototype in Claude Design.** Run `/design-sync` first if the owner
   changed the design system, so the prototype uses the current
   `brand/tokens/`. Iterate until the key frames and timing feel right.
3. **Land the handoff bundle.** Export the Claude Design handoff bundle and put
   it into `motion/concepts/<id>/handoff/` unchanged. Keep:
   - the preview HTML (`handoff/index.html` or as exported),
   - referenced assets (images, SVG),
   - the bundle's own README/spec if it has one.
   Add key-frame screenshots as `frames/01.png`, `02.png`, … if the bundle has
   none. Do not hand-edit the bundle; corrections go into `CONCEPT.md`.
4. **Check against the principles** (`MOTION-PRINCIPLES.md` §5 checklist) and
   note deviations with a reason in `CONCEPT.md`.
5. **Send the task.** Create `.oktober/tasks/T-xxx-<slug>.md` (owner `codex`,
   lane `motion`) with the task body below, and send it:
   `node .oktober/bin/oktober.mjs msg codex TASK "<Titel>" --task T-xxx --body-file <file>`.
   Codex produces in `motion/productions/<id>/` (video, HyperFrames) or
   `motion/ui/` (UI motion) and reports `DONE`. Claude reviews against
   `CONCEPT.md` and the checklist.

## Template: `CONCEPT.md`

```markdown
# <Title>
id: <YYYY-MM-slug>
status: concept | prototyped | handed-off | produced

## Goal
<What should the viewer know or do afterwards? One sentence.>

## Format
<9:16 · 1:1 · 16:9 · UI> — length <s> — platform <where it runs>

## Beats
| # | Time | What we see | Text / caption | Motion (token) |
|---|---|---|---|---|
| 1 | 0.0–1.5 s | ... | ... | diagonal reveal (dur-slow, ease-emphasis) |

## Copy
<All on-screen text and captions, final wording, German.>

## Tokens and assets
<Which WIED tokens, colours, fonts, logo variant; which catalog blocks.>

## References
<Links or files that show the intended feel.>

## Deviations from MOTION-PRINCIPLES.md
<None, or what and why.>
```

## Template: Codex task body

```markdown
## Ziel
Produziere <Titel> nach `motion/concepts/<id>/CONCEPT.md` und dem Handoff in
`motion/concepts/<id>/handoff/`. Ausgabe: `motion/productions/<id>/`
(bzw. `motion/ui/`).

## Akzeptanz
- [ ] Alle Beats aus CONCEPT.md in Reihenfolge und Timing (±100 ms)
- [ ] Nur Motion-Tokens aus `brand/WIED-STANDARDS.md` §6
- [ ] Untertitel vorhanden (Video); reduced-motion-Variante (UI)
- [ ] Lokal gerendert: <Formate> als MP4, Maße geprüft
- [ ] Fremdvorlagen in `motion/CREDITS.md` mit Quelle, Revision, Lizenz
- [ ] Nicht freigegebene Markenwerte als "vorläufig" markiert

## Nicht tun
- Konzept oder Handoff-Bundle ändern (Abweichungen als QUESTION melden)
- Cloud-Rendering oder kostenpflichtige Dienste ohne FREIGABE
```

## When `/design-sync` runs
- The owner changed the WIED design system in Claude Design, or
- Codex reports token drift (`BUG` or `QUESTION` mentioning `brand/tokens/`), or
- before prototyping a new concept if `brand/tokens/` is older than the last
  design-system change.

`brand/tokens/` is the machine-readable mirror of the design system (Claude's
lane); `brand/WIED-STANDARDS.md` is the human-readable rulebook (Codex's lane).
When they disagree, the owner-approved source wins and the other is fixed.
