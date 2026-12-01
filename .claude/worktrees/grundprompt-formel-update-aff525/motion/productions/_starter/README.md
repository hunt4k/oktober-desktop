# WIED HyperFrames starter — vorläufig

Three independent, six-second silent compositions with the supplied WIED claim
and persistent captions: `index.html` (1920×1080), `formats/portrait/index.html` (1080×1920),
and `formats/square/index.html` (1080×1080). Each uses the same local CSS/WAAPI implementation;
no render-time CDN, font download, cloud service or credential is required.

Colors, font families and motion are approved by D-017/D-018: WIED red/rose,
black/white, Times New Roman headings and local Source Sans 3 text. Color and
motion tokens are read from `brand/WIED-STANDARDS.md` at build time. Remaining
layout/type-size/logo rules are **vorläufig**; the visible notice says so.
The unchanged raster of the supplied black logo page is an internal preview
asset; external usage rights and logo rules remain open.

From this directory:

```powershell
npm run build
npm run check
npm run dev
npm run render
npm run verify
```

`build` regenerates all three HTML entry points and `assets/preview-tokens.css`.
It reuses the inspected PDF-page raster in `tmp/pdfs/wied-logo-schwarz.png`
when present, otherwise the bundled unchanged raster. No temporary source file
is required to rebuild, check, preview or render the starter.

`check` creates isolated, ignored verification fixtures and runs the full
HyperFrames lint/runtime/layout/contrast gate at 0, 0.75, 1.2, 2 and
5.9 seconds for every format. It preserves the production entry points.
Reports are in `.verification/<format>/check-output.txt`.
The CLI's `nested_structure_needs_subcomposition` advice is reviewed: this
starter is one scene with one row per element kind, deliberately authored in
one file. It introduces no scene boundaries or nested timelines.
The CLI motion audit is disabled by default; choreography is inspected in
the rendered contact sheets, including the reveal and final held state.

`dev` starts the Studio preview through the pinned local wrapper. Studio lets
you edit text and timing. The default assembled project is the landscape
composition. To preview another fixed format, open its corresponding
verification fixture after `check`; do not scale the landscape canvas.

`render` runs three local `npx hyperframes@0.8.137 render` calls through
`../hyperframes-local.mjs`, without shell-string interpolation. It writes
`renders/landscape.mp4`, `renders/portrait.mp4` and `renders/square.mp4` at 30 fps.
D-014 already authorizes local rendering. Output files are ignored by git.
Per-format logs are `renders/<format>.render.log`; render-all rejects static
lint errors even when the CLI's render command continues. `verify` requires
the exact dimensions, 6 s, 30 fps and 180 frames, then creates contact sheets
and `probe.json` under `tmp/review/t013/` for visual inspection.

The wrapper pins version 0.8.137 and disables telemetry and skill autochanges.
Usage remains unknown because no credentials have been authorized. It refuses
cloud, publication, auth and feedback commands. No paid service is used.

The alternate files have separate directories under `formats/` because the
pinned CLI rejects multiple entry points in the directory containing the
rendered file, including a nested `formats/` directory. `data-no-timeline`
declares the native WAAPI driver and avoids waiting for a GSAP timeline.
`build` copies the shared CSS/JS/assets into both format folders so each is a
self-contained composition with root-relative asset paths. This avoids the
CLI's parent-traversal error and works in both Studio and local rendering.

Motion: a bottom-left to top-right card wipe starts at 0.5 s (480 ms),
followed by three line rises from 1.0 s (280 ms; 80 ms stagger). The completed
claim holds through the end. Captions and the preview notice are visible
throughout. `prefers-reduced-motion: reduce` shows the held state immediately.
Portrait content stays between the top 14% and bottom 20% safe zones.

Catalog structure and revision/license records are in `../../CREDITS.md` and
`sources/`. No GSAP runtime or Montserrat font from the original block is used.
Source Sans 3 (Regular/Italic/Semibold/Bold) and OFL-1.1 are bundled in
`assets/fonts/`. Times New Roman resolves locally; the Times fallback also
declares the local installed family, preventing the compiler's external alias
download. The final generic serif fallback applies if neither local face exists.
