# Motion concept — Oktober Desktop ("Oktober Glass", formerly "Oktober Black")

Since 0.2.0 the look is **Oktober Glass**, taken 1:1 from the owner-supplied
reference build (D-022). Everything below still holds. The section
"Glass additions" lists what the reference changed, and the reference's
`motion/ui/motion.css` is binding where the two differ.

Owner: Claude (motion director). Production: Codex in `motion/ui/` (T-010).
Source: `brand/oktober-black-claude.mp4` (20 s, 1920×1080, 30 fps), analysed
frame by frame around 4.5–11 s (recipient popover) and 11.5–14.5 s (preview
card). Look: pure black/white/grey (D-005). Timing tokens: the approved values
from `brand/WIED-STANDARDS.md` §6 are reused as the calm default (D-005), no
WIED colours.

## Character
Calm, quiet, certain. Nothing bounces, nothing flashes. Motion only confirms
something real happened (a click, new data); it never decorates idle time.
The film's **camera moves and mouse pointer are not app motion** (zoom-ins at
~4 s and ~12 s are the video's editing).

## Tokens
| Token | Value | Use |
|---|---|---|
| `--ok-dur-fast` | 160ms | hover, press, chip text swap |
| `--ok-dur-base` | 280ms | popover, card enter, tab underline |
| `--ok-dur-slow` | 480ms | preview card, progress bar fill |
| `--ok-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | default |
| `--ok-ease-emphasis` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | entrances |
| `--ok-ease-exit` | `cubic-bezier(0.3, 0, 1, 1)` | exits, 70 % of entry duration |
| `--ok-stagger` | 40ms | siblings, max 5 |
| `--ok-rise` | 8px | entrance offset (UI is denser than the 16px video rule) |

Codex may map these onto the names in `styles/tokens.css`; values are binding.

## Moments (in video order)

### M1 — Recipient popover opens (video 5.2–5.8 s)
Trigger: click on "An beide" in the composer (or Enter/Space on it).
1. Composer placeholder "Was soll als Nächstes passieren?" dims to ~35 %
   opacity (`dur-fast`, standard) while the popover is open.
2. Popover panel: opacity 0 → 1, translateY(`--ok-rise`) → 0, scale .98 → 1,
   origin bottom-left at the trigger; `dur-base`, emphasis. A small arrow
   points to the trigger.
3. Title "AN WEN GEHT DEIN AUFTRAG?" and the three round buttons Claude /
   Codex / Beide enter with `--ok-stagger` (title, then buttons left → right),
   opacity + 4px rise, `dur-base`, emphasis.
4. The selected button (default: Beide) settles last: its fill brightens from
   grey to white over `dur-fast` — the only "light-up" in the film.

### M2 — Choosing a recipient (video 7–10 s)
- Hover on a button: background one grey step lighter, `dur-fast`. No scale.
- Click: the chosen button turns white (selected), the others return to grey,
  `dur-fast`; the trigger label swaps ("An Claude" / "An Codex" / "An beide")
  with a 120ms cross-fade. Popover closes (M3) after 120ms so the choice is seen.
- Keyboard: arrows move focus, Enter selects, Escape closes. Focus ring is
  immediate (no animation).

### M3 — Popover closes (video ~10.5 s)
Reverse of M1 without stagger: opacity 1 → 0, translateY 0 → 4px,
`dur-base × 0.7` (~200ms), exit easing. Placeholder returns to full opacity.
Outside click and Escape use the same exit.

### M4 — "Arbeitet" indicator (video 0–13 s, "• • • Vorschau wird vorbereitet")
Shown while an agent is `busy`, as the last line of its activity feed.
Three 4px dots, opacity .25 → 1 → .25 in sequence, 1200ms loop, linear, 160ms
offset per dot. Loops only while `busy`; never more than 3 flashes per second.
Under reduced motion: static "…" text.

### M5 — Approval card update (video ~12.3 s)
Trigger: `approvals.length` changes (e.g. 0 → 1).
The stat card's number and caption cross-fade: old out `dur-fast` (exit),
new in `dur-base` with 4px rise (emphasis). Label changes from
"DESIGNVORSCHAU / In Arbeit" to "FREIGABEN / 1 Freigabe" and an arrow
appears at the bottom right. No pulsing badge.

### M6 — Result card enters the panel (video 13.2–13.7 s)
Trigger: a new `review` activity item (agent sent `DONE`).
1. The "Arbeitet" line (M4) fades out, `dur-fast`, exit.
2. The card enters: opacity 0 → 1, translateY(`--ok-rise`) → 0, slight blur
   4px → 0 (the film shows a soft focus pull), `dur-slow`, emphasis.
3. Follow-up lines below it ("✓ …", "→ Entwurf an Claude zur Prüfung")
   stagger in after the card, `--ok-stagger`, 4px rise, `dur-base`.
4. The panel's status chip swaps "Arbeitet" → "✦ Bereit" (cross-fade,
   `dur-fast`) at the same moment as step 2.
5. If the feed is scrolled to the bottom, it follows smoothly
   (`scrollTo({ behavior: 'smooth' })`); if the owner scrolled up, it does not
   jump.

### M7 — New activity items (general)
Any new feed item: opacity 0 → 1 + 4px rise, `dur-base`, emphasis. Several
items from one state update stagger (max 5, then the rest appear at once).
Items present at first render do not animate.

### M8 — Progress bar (video: "8 / 12 Aufgaben")
Width changes animate over `dur-slow`, standard. The number cross-fades like
M5. First render: no animation.

### M9 — Tabs Aktivität / Terminal
Underline slides to the active tab, `dur-base`, standard. Content swaps with a
`dur-fast` cross-fade; xterm is never animated (only its container's opacity).

### M10 — Window and app start
Window appears already painted (`backgroundColor` matches, no white flash).
Initial content: one fade of the whole workspace, `dur-base`, no stagger.
Navigation between sidebar views: content cross-fade `dur-fast`.

## Glass additions (0.2.0, from the reference build)
Documented here, not designed here: these come unchanged from the reference
(`motion/ui/motion.css`, `styles/*.css`).
- Hover and press: the calm `dur-fast` transitions now also animate
  `box-shadow` (the glass edge). They cover the project switcher, recent
  projects, search trigger and results, the composer and text inputs as well.
- Sidebar icons and tab labels fade opacity and colour on hover (`dur-fast`).
- M9 tab underline: a 2px rounded bright line, lifted 6px off the panel edge,
  with a soft glow. It still slides with `dur-base`, standard easing.
- M1 popover arrow: only the lower half of the diamond is drawn, so it never
  doubles the translucent glass; it has no blur of its own.
- Terminal hint: enters with a `dur-fast` fade and a rise of a quarter of the
  motion distance (`okt-terminal-hint-in`, `styles/terminal.css`).
- Settings switches: the knob slides 16px (`dur-fast`, standard); under
  reduced motion only its colour changes.
- Approvals dialog: its lightly blurred backdrop fades in and out together
  with the panel.
- The backdrop (`styles/glass.css`) is static on purpose: every glass pane
  re-blurs whatever moves behind it, so nothing loops behind the panels.

## Reduced motion
`prefers-reduced-motion: reduce` → no translation, scale or blur anywhere;
opacity fades of at most 160ms; M4 dots static; smooth scroll off.

## What not to do
- No animation on terminal output, no typewriter effects on agent text.
- No looping or attention animations on idle elements, except M4 while busy.
- No sound. No colours outside the grey scale, except the agent marks in
  their vendor colours (D-023).
- Do not tie motion to film timings; tie it to real events (state, clicks).

## Acceptance (for T-010)
- M1–M9 implemented with CSS transitions/keyframes or the Web Animations API,
  tokens as above, all in `motion/ui/` and used by the shell.
- Side by side with the video at 1920×1080: popover open (8 s) and result card
  (16 s) match in feel and end state.
- Reduced motion verified.
