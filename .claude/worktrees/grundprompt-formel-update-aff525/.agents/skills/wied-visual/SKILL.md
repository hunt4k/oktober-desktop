---
name: wied-visual
description: Apply and check the WIED visual standards (colors, typography, logo, imagery, tone, motion tokens) on every visual output in an Oktober project, and build brand/WIED-STANDARDS.md from the owner's material. Use it for any UI, graphic, slide, video or animation work, and whenever new files appear in brand/.
---

# WIED Visual Standards

`brand/WIED-STANDARDS.md` is the single source of truth for how WIED looks,
reads and moves. You (Codex) own it. Claude contributes design tokens from
Claude Design into `brand/tokens/` via `/design-sync`.

## 1. Building the standards from owner material
Inputs are whatever the owner puts in `brand/`: a style guide PDF, logo files,
color values, font files, example materials, and `brand/tokens/` from Claude.

1. Extract only what the material says. **Never invent brand values.**
   Anything you can't back with a source stays `TODO(user): <what exactly is
   needed>`.
2. Record each value's source: `#1A4D8F — source: Styleguide.pdf p.4`.
3. If `brand/tokens/` and the style guide conflict, send a `QUESTION` to
   Claude. Claude decides or escalates.
4. Missing material goes into one `FRAGE` in `.oktober/inbox/to-human/` with a
   checklist. Don't send one question per value.

## 2. Applying the standards
- Use only the defined colors, as CSS custom properties or tokens. No ad-hoc
  hex values.
- Use only the defined fonts, with the defined fallbacks.
- Logo: only from `brand/assets/`, with the minimum size and clear space.
  Never recolor or distort it.
- Text tone as defined (du or Sie, wording, no-go words). Copy that will be
  published needs owner approval (`FREIGABE`).
- Motion: durations and easings only from the motion tokens.

## 3. Checking a visual (before every `DONE` that contains visuals)
- [ ] Colors only from the standards, with contrast at least WCAG AA (4.5:1
      for body text)
- [ ] Fonts and sizes per the type scale
- [ ] Logo usage correct
- [ ] Tone matches
- [ ] Motion uses the token durations and easings, and honors
      `prefers-reduced-motion`
- [ ] If standards are incomplete: the output is marked **"vorläufig"** in its
      `DONE` message and in the file or slide itself

## 4. Reviewing others
When Claude's work touches visuals, check it against §3 and report deviations
as a `BUG` (P2) or a `PROPOSAL`. Don't edit Claude's lane.
