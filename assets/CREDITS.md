# Application asset credits

The app uses grayscale and Inter under local decisions D-005 and D-008.
WIED marks and colors remain governed by `brand/WIED-STANDARDS.md` for WIED
material; they are not application assets.

| Used in | Source | Author | License | Changes |
|---|---|---|---|---|
| App UI typography, `assets/fonts/` | [Inter 4.1](https://github.com/rsms/inter/tree/e3a3d4c57d5ecc01453a575621882a384c1995a3) | The Inter Project Authors | OFL-1.1, local D-008 | Unmodified variable WOFF2 fonts; local CSS registration |
| Sidebar and controls, `assets/icons/` | [Lucide](https://github.com/lucide-icons/lucide/tree/3bcf71f7cf4b6c7eeb1ec086425cc2028b990432) | Lucide Icons and Contributors; Feather icons by Cole Bemis | ISC with included MIT notices | Unmodified upstream SVG files |
| Claude identification, `assets/agents/claude.svg` | [Anthropic official press kit](https://www.anthropic.com/press-kit), Claude Spark - Clay.svg | Anthropic | Vendor-owned brand asset; owner explicitly requested original marks (D-021) | Original bytes preserved; CSS displays the symbol in monochrome |
| Codex identification, `assets/agents/codex.png` | Official installed OpenAI.Codex Windows package 26.1002.7124.0 | OpenAI | Vendor-owned brand asset; owner explicitly requested original marks (D-021) | Unmodified transparent white 256-pixel application symbol |

Font source URLs, sizes and SHA-256 hashes are in `fonts/source.json`; the
complete license is `fonts/LICENSE-Inter.txt`. `fonts/fetch-inter.mjs` fetches
the fixed revision for restoration. The application loads only frozen local
files. Icon credits are recorded in `icons/source.json` and `icons/LICENSE`.
Agent symbol provenance and SHA-256 hashes are in `agents/source.json`. These
marks identify the actual agents; their ownership is separate from the app's
permissively licensed code and UI icons.
