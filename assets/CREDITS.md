# Application asset credits

The app uses grayscale and Inter under local decisions D-005 and D-008.
WIED marks and colors remain governed by `brand/WIED-STANDARDS.md` for WIED
material; they are not application assets.

| Used in | Source | Author | License | Changes |
|---|---|---|---|---|
| App UI typography, `assets/fonts/` | [Inter 4.1](https://github.com/rsms/inter/tree/e3a3d4c57d5ecc01453a575621882a384c1995a3) | The Inter Project Authors | OFL-1.1, local D-008 | Unmodified variable WOFF2 fonts; local CSS registration |
| Sidebar, agent glyphs and controls, `assets/icons/` | [Lucide](https://github.com/lucide-icons/lucide/tree/3bcf71f7cf4b6c7eeb1ec086425cc2028b990432) | Lucide Icons and Contributors; Feather icons by Cole Bemis | ISC with included MIT notices | Unmodified upstream SVG files; neutral asterisk and terminal glyphs for agents |

Font source URLs, sizes and SHA-256 hashes are in `fonts/source.json`; the
complete license is `fonts/LICENSE-Inter.txt`. `fonts/fetch-inter.mjs` fetches
the fixed revision for restoration. The application loads only frozen local
files. Icon credits are recorded in `icons/source.json` and `icons/LICENSE`.
