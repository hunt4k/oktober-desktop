# WIED Standards

Owner: Codex. Source of truth for WIED visuals. Provenance clarified 2026-10-09.
The approved baseline was inherited from `C:/Users/HFL/Desktop/oktober` (the Hub)
and its `brand/Styleguide WIED & am (2).pdf`, page 1, visually inspected in full
on 2026-10-07. A matching source PDF is present in this project's `brand/`.
Owner instruction “follow Styleguide” is inherited Hub D-018; motion approval
is inherited Hub D-017. Colors, font families and motion remain approved.
Page 2 belongs to **audiomanufaktur** and supplies no WIED tokens.

Local project D-005: the app uses pure black/white and Inter. The WIED palette,
typography, logo and tone govern WIED material. The app reuses the timing and
easing tokens in §6; its visual direction follows local D-005.

Remaining WIED gaps concern usage rules, type sizes, imagery and tone. Their
consolidated checklist is in the Hub's
`.oktober/inbox/to-human/20261007-085334-codex-FRAGE-offene-wied-detailangaben-kein-arbeitsst.md`.
These gaps apply to future WIED material and do not block app implementation.

## 1. Colors

| Role / CSS token | Value | Source |
|---|---|---|
| Primary `--wied-color-primary` | `#A31926` | Styleguide p.1 WIED ROT, RGB 163/25/38; CMYK 24/100/84/20 |
| Secondary/accent `--wied-color-accent` | `#CF8B7F` | Styleguide p.1 WIED ROSE, RGB 207/139/127; CMYK 12/50/42/10 |
| Text `--wied-color-text` | `#000000` | Inherited Hub D-018: derived from logo black CMYK 0/0/0/100 |
| Background `--wied-color-background` | `#FFFFFF` | Inherited Hub D-018: white surface derived from source material |

TODO(user): success, warning and error colors (or confirm text/icons without
separate status colors). Never infer these from the palette.

WCAG contrast uses sRGB relative luminance, checked 2026-10-07 with
`node brand/check-palette.mjs`. Body text requires 4.5:1. Use white on primary,
primary on white, black on rose. Small white or primary text on rose fails AA.

Measured ratios: red/white **7.71:1**, white/red **7.71:1**, black/rose
**7.65:1**; white/rose 2.74:1 and red/rose 2.81:1 fail the body-text threshold.

## 2. Typography

| Use | Family | Weights | Fallback | Source |
|---|---|---|---|---|
| Logo name/headline | Times New Roman | normal/bold as installed | Times, serif | Styleguide p.1 “Logo Name”; headline assignment inherited Hub D-018/T-016 |
| Body/captions/UI | Source Sans 3 | Regular 400, Italic 400, Semibold 600, Bold 700 | system-ui, sans-serif | Styleguide p.1 Source Sans Pro; Source Sans 3 substitution inherited Hub D-018 |

CSS: `--wied-font-heading: "Times New Roman", Times, serif` and
`--wied-font-body: "Source Sans 3", system-ui, sans-serif`.
Four local OpenType files and OFL-1.1 text are in `brand/assets/fonts/`, with
revision and SHA-256 hashes in `source.json`. Source: Adobe's official
https://github.com/adobe-fonts/source-sans repository, revision
`87b37a2daaed80fcb8e8ccb0085c4d72ddade12e`. The Hub's OFL-1.1 font exception
is inherited (Hub D-018 and Hub `oktober.config.json → motion.fontLicenses`).
Local D-008 permits OFL-1.1 fonts; local D-012 records the matching configuration
exception. Times New Roman resolves from the OS; no proprietary font file is
redistributed. Missing Times New Roman falls back to Times/serif and must be disclosed.

TODO(user): type scale, line heights, heading weights and minimum text sizes.
Preview sizes remain technical layout choices, labeled as such.

## 3. Logo

Original assets: `brand/assets/Wied_Logo_farbig.pdf` and
`brand/assets/Wied_Logo_schwarz.pdf`, unchanged owner PDFs. Lockup: WIED,
hearing symbol, “VERSTEHT | HÖREN | RICHTIG GUT”. Source: both PDFs p.1 and
Styleguide p.1. Never recolor, distort or add effects. The guide shows
color/black on white and white on red/black: use corresponding original assets
when supplied, do not recreate those variants from the current files.

A4 logo reference width: **4 cm**, Styleguide p.1 “A4: Logo 4cm”. This is a
print reference, not a universal web minimum. The Hub starter contains an
unchanged raster of the full black PDF page at
`motion/productions/_starter/assets/wied-logo-schwarz.png` for internal motion
previews. That raster exists only in the Hub; it is not a new lockup or an
approved transparent web asset.

TODO(user): transparent SVG/PNG variants, clear space, digital minimum size,
full background-placement rules and general asset usage rights.

## 4. Imagery and graphics

Original stripe references `links oben.jpg` and `rechts unten.jpg` are
unchanged in `brand/assets/`. Styleguide p.1 stripe sizes:
**A5 35×30 mm**, **A4 50×44 mm**. Preserve proportions; do not infer screen
pixels from print sizes. Asset copies match their brand-root originals byte
for byte (checked 2026-10-07).

TODO(user): photo/illustration style, icon set, stripe placement and general
asset usage rules. The building photo on p.1 is a reference, not an export asset.

## 5. Tone of voice

TODO(user): du or Sie; preferred wording and prohibited terms. The Hub starter
uses only the supplied claim. Hub UI demo copy is an internal technical sample.

## 6. Motion tokens

Inherited owner approval: Hub D-017 (2026-10-07), following Claude's Hub
`motion/concepts/MOTION-PRINCIPLES.md` §§2–4 and Hub D-010. That principles file
currently exists only in the Hub.

| Token | Value | Use |
|---|---|---|
| `--wied-dur-fast` | `160ms` | hover, press |
| `--wied-dur-base` | `280ms` | UI transitions |
| `--wied-dur-slow` | `480ms` | section reveals, video scene changes |
| `--wied-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | default |
| `--wied-ease-emphasis` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | entrances |

Character: calm, clear, determined. Exit duration is 70% of entry, exit easing
`cubic-bezier(0.3, 0, 1, 1)`; stagger 40ms UI / 80ms video, at most five
siblings; slide 16px; spinner 800ms/turn, linear. Focus is immediate,
disabled controls do not move. Wipes travel bottom-left → top-right. Captions
in all video formats; vertical text avoids top 14% / bottom 20%. No flashing
more than three times per second. `prefers-reduced-motion` shows final states
or fades at most 160ms, without translation or scale.

## 7. Formats and preview status

| Format | Size | Source |
|---|---|---|
| Social vertical | 1080×1920 (9:16) | Inherited Hub MASTER-PROMPT step 7 |
| Social square | 1080×1080 (1:1) | Inherited Hub MASTER-PROMPT step 7 |
| Explainer | 1920×1080 (16:9) | Inherited Hub MASTER-PROMPT step 7 |

Local `oktober.config.json → motion.video` lists these aspect ratios as delivery
possibilities. The pixel sizes come from the Hub production baseline, not a
local master-prompt step or a project-specific video assignment.

The Hub starter/UI use the approved palette, font families and motion; those
reference implementations currently exist only in the Hub. For WIED previews,
label remaining layout/type-scale/logo/tone choices **vorläufig** without
claiming that approved colors/fonts/motion are still awaiting approval.
