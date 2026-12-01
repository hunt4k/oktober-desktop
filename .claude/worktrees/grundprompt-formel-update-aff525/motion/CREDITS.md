# Credits

Every external template, block, font or asset used in motion work. Allowed
licenses: MIT, Apache-2.0, BSD, ISC, CC0. Anything else needs `FREIGABE`.

| Used in | Source (URL) | Author | License | Changes |
|---|---|---|---|---|
| `motion/ui/` (consulted guidance only; original implementation) | https://github.com/lottiefiles/motion-design-skill | LottieFiles | MIT, installed skill metadata version 1.0.0 | Followed the project's director brief; no external snippet or runtime copied |
| `motion/productions/_starter/` | https://github.com/heygen-com/hyperframes/tree/b9998dd5a823f70c40fc6978b18c0b63546d967d/registry/blocks/lt-clean-bar | HeyGen / HyperFrames contributors | Apache-2.0; pinned revision `b9998dd5a823f70c40fc6978b18c0b63546d967d`; source license saved in `_starter/sources/` | Card, side tab and text-stack structure adapted to three fixed formats; removed shadows, rounding, source colors, Montserrat and GSAP CDN; native WAAPI, no copied source font or animation runtime |
| Local authoring/render CLI for `_starter/` | https://www.npmjs.com/package/hyperframes/v/0.8.137 | HeyGen / HyperFrames contributors | Apache-2.0; pinned npm version `0.8.137` | Runs through local wrapper; telemetry and skill autochanges disabled; no cloud or credential commands |

Owner-supplied WIED logo: `brand/assets/Wied_Logo_schwarz.pdf` (SHA-256
`475c96dc48b9bdf72873b03dd4f5bab58b14c3340bc5629440f5abd5b3b877f5`).
The unchanged inspected page raster is bundled as `_starter/assets/wied-logo-schwarz.png`
for the internal preview. This is owner material, not an external open-source
template. Publication and general usage rights remain `TODO(user)` in the standards.
Source Sans 3 fonts are bundled; Times New Roman resolves from the installed OS
with Times/serif fallback, and no proprietary font file is copied. WAAPI is browser-native.

| Used in | Source | Author | License | Changes |
|---|---|---|---|---|
| `brand/assets/fonts/`, `motion/ui/`, `_starter/assets/fonts/` | https://github.com/adobe-fonts/source-sans/tree/87b37a2daaed80fcb8e8ccb0085c4d72ddade12e | Adobe / Paul D. Hunt | OFL-1.1, authorized for fonts by D-018 and motion.fontLicenses; saved LICENSE-SourceSans3.md and SHA-256 source.json | Unmodified Regular, Italic (It), Semibold and Bold OpenType fonts, locally loaded as Source Sans 3 |
