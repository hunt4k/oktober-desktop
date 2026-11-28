# Changelog

All notable changes to Oktober Desktop are documented here.

## [0.1.0] — 2026-11-28

### Added
- **Monochrome glass design.** Frosted panels over a near-black backdrop with light pools and blurred chrome rings (`styles/glass.css`, glass tokens in `styles/tokens.css`).
- Floating glass sidebar, header bar, summary cards, agent panels and composer; overlay-glass dialogs and recipient picker.
- Transparent terminals sitting in glass wells; grey-scale ANSI palette with clear dim/bright steps.
- Pill switches, well inputs and glass buttons in Settings; glass approval dialog.
- `prefers-reduced-transparency` fallback to solid dark panes.
- Claude Code setup: **projekt-formel** skill, **ponytail** plugin, **graphify** instructions; `CLAUDE.md`.

### Changed
- Agent marks keep their original vendor colours (Claude spark in Clay, OpenAI knot in white) instead of being recoloured.
- Active navigation and selected states use a light glass highlight instead of solid white blocks.

### Fixed
- Dialogs without actions (Projects, Search) printed a stray `null`.
- The agent panels' Start/Stop buttons were covered by the tab bar and could not be clicked.
- xterm.js silently ignored CSS Color 4 colours (`rgb(r g b / a)`); theme colours are now converted.
- The “Proposed” column heading overflowed at the 1100 px window minimum.
