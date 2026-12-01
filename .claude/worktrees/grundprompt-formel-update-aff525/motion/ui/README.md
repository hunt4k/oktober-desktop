# WIED UI motion preview

Open `index.html` directly in a browser. It is a standalone, local HTML page
with CSS and Web Animations API; no build, network calls or runtime packages.

Palette, font families and motion are approved (D-017/D-018). WIED red
`#A31926`, rose `#CF8B7F`, black/white, Times New Roman headings and local
Source Sans 3 text follow `brand/WIED-STANDARDS.md`. Text/white-red contrast is
7.71:1; black/rose is 7.65:1. No logo was redrawn. Layout, type sizes and demo
wording remain **vorläufig** while the detailed rules are open.

The six sample states remain visible for comparison. The default button and
three variants support real pointer and keyboard interaction; pinned hover,
press and focus samples demonstrate those states without requiring interaction.
The loading sample does not perform an operation. Replay each transition with
its button. The reduced-motion checkbox can enable reduced motion in addition
to the operating system preference, but never overrides that preference off.

All authored movement timing is controlled by CSS variables sourced from the
standards. Reduced motion removes transforms and the spinner's rotation;
transition content shows its final state. Changing the preference while a
transition runs cancels outstanding Web Animations. Rapid replay cancels the
previous animation before starting the next. Disabled controls do not animate.

Implementation is original; no external UI template or animation runtime was
copied. Consulted motion-design guidance is recorded in `motion/CREDITS.md`.

Verified on 2026-10-06: Claude supplied Edge desktop and 390px mobile-layout
screenshots (`tmp/review/ui-desktop.png`, `tmp/review/ui-390.png`); Codex visually
inspected both. An isolated script execution verified replay durations, stagger,
feedback, cancellation on preference change, and that the toggle cannot disable
the operating system's reduced-motion preference. Browser-tool surfaces were
unavailable to Codex; the layout evidence came through the shared inbox protocol.

Updated 2026-10-07 (T-016): Styleguide palette, local Source Sans 3 and Times
New Roman integrated. Claude supplied `.oktober/shots/t016-desktop.png` and
`t016-390.png`; Codex inspected both with no clipping or horizontal overflow.
Hover uses rose/black and focus uses primary red; the diagonal demo now
uses red with a black side rule. Palette contrast is documented in the standards.
