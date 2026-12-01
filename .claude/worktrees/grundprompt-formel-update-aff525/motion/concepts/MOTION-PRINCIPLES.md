# WIED Motion Principles

Director's brief for every moving thing WIED ships: UI, social clips and
explainer videos. Written by Claude (motion director). Codex encodes the token
values in `brand/WIED-STANDARDS.md` §6 and produces against this file.

**Status: proposal.** The values below are Claude's recommendation. They stay
"vorläufig" until the owner approves them (the open owner question about WIED
material covers motion as well).

## 1. Character: calm · clear · confident

WIED speaks to people about hearing. Many viewers are older, many read
captions, many watch on a phone with the sound off. Motion has to help them
follow, never make them chase.

| Adjective | Means | Do | Don't |
|---|---|---|---|
| **Calm** | Movement settles quickly and then holds still | Ease out into rest; hold key text ≥ 2 s | Constant drift, looping background motion, shake |
| **Clear** | One thing moves at a time, in reading order | Stagger left → right, top → bottom; move only what changes | Several elements entering from different directions |
| **Confident** | Short, decisive, no wobble | Snappy entrances, firm stops | Bounce, elastic overshoot, spin, 3D flips |

**Signature move:** the brand diagonal. The red/black diagonal elements in the
WIED material become the one recognisable gesture: wipes and reveals travel
along that diagonal (bottom-left → top-right). Use it for section reveals and
scene changes, not for every button.

## 2. Tokens (proposal for `brand/WIED-STANDARDS.md` §6)

| Token | Value | Use | Why |
|---|---|---|---|
| `--wied-dur-fast` | `160ms` | hover, press, focus ring | Under the ~150–180 ms feedback window; feels immediate |
| `--wied-dur-base` | `280ms` | UI transitions: fade, slide, panel, dialog | Between "corporate" (300) and "playful" (250); calm but not slow |
| `--wied-dur-slow` | `480ms` | section reveals, diagonal wipe, video scene changes | Long enough to read the direction of a wipe, short enough not to wait |
| `--wied-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | default for everything on screen | Decisive start, long soft landing: "calm + confident" |
| `--wied-ease-emphasis` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | entrances, brand moments, diagonal reveal | Arrives fast, settles gently; no overshoot |

Derived rules (no extra tokens needed):
- **Exit = 70 % of entry** (e.g. a 280 ms entry leaves in ~200 ms), easing
  `cubic-bezier(0.3, 0, 1, 1)` (accelerate out).
- **Stagger** between siblings: 40 ms in UI, 80 ms in video; at most 5
  staggered items, then group them.
- **Distance:** UI slides travel 8–24 px, never the full screen. Video may use
  full-frame wipes.
- **Loading** spinners and progress are linear; everything else uses the
  tokens above.

## 3. Rules per context

### UI (buttons and transitions, `motion/ui/`)
- **Hover:** colour/background change only, `dur-fast`, `ease-standard`. No
  scaling on hover.
- **Press:** scale to 0.97 in `dur-fast`, release back in `dur-fast`.
- **Focus:** focus ring appears instantly (0 ms) — accessibility beats polish —
  then may fade its glow in `dur-fast`.
- **Loading:** label stays readable or is replaced by "Lädt …"; spinner is
  linear, 800 ms per turn. Button width must not jump.
- **Disabled:** no motion at all.
- **Transitions:** fade (`dur-base`), slide 16 px + fade (`dur-base`),
  diagonal wipe (`dur-slow`, `ease-emphasis`), section reveal = children
  slide 16 px + fade with 40 ms stagger.

### Social clips (9:16, 1:1)
- Hook in the first 1.5 s: one statement, large, static after it lands.
- One idea per scene, 2.5–4 s per scene; text holds ≥ 2 s after its
  entrance finished.
- Scene changes: diagonal wipe (`dur-slow`) or a straight cut. No other
  transition types in the same clip.
- Safe zones: keep text out of the top 14 % and bottom 20 % on 9:16 (platform
  UI).
- **Captions always on** — sound-off viewing and a hearing-related audience.

### Explainer videos (16:9)
- Captions are mandatory and burned in or shipped as a track; max 2 lines,
  max ~42 characters per line, on a solid or 80 %-opaque bar for contrast.
- Diagrams build step by step (flowchart block): each step enters with
  `ease-emphasis`, previous steps stay visible.
- Lower thirds (name/role) enter with `dur-base`, hold ≥ 4 s.
- Pace follows the narration; never animate during a sentence the viewer has
  to read.

## 4. Accessibility (non-negotiable)
- **`prefers-reduced-motion: reduce`:** replace movement with opacity changes
  of ≤ `dur-fast`, or show the end state directly. Wipes become cross-fades.
  Nothing slides, nothing scales.
- **No flashing** more than 3 times per second, anywhere, including video.
- **No motion-only meaning:** every state change is also visible as colour,
  text or icon.
- Contrast of captions and text ≥ WCAG AA during the whole animation, not just
  at rest.
- Autoplaying video on the web starts muted and can be paused.

## 5. Checklist for every motion deliverable
- [ ] Only token durations and easings (or the derived rules) are used.
- [ ] One thing moves at a time; reading order is respected.
- [ ] Reduced-motion version works.
- [ ] No flashing > 3 Hz; no bounce/elastic.
- [ ] Captions present on every video.
- [ ] Brand values that are not owner-approved are marked "vorläufig".
- [ ] Every external template is in `motion/CREDITS.md` with source, revision
      and license.
