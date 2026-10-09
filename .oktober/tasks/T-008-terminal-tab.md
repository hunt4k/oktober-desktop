---
id: T-008
title: Terminal-Tab mit xterm.js
goal: G-2
owner: codex
lane: visual
status: todo
priority: P2
grants: []
depends_on: [T-004, T-007]
---
## Ziel
`ui/components/terminal-view.mjs`: xterm.js 6 + addon-fit im Tab „Terminal“ jedes Agenten-Panels, Farben schwarz-weiß aus den Tokens, Puffer beim Tab-Wechsel erhalten (`session:buffer` laden), Größe an `session:resize` melden. xterm wird aus `node_modules` lokal geladen, kein CDN.

## Akzeptanz
- [ ] Claude- und Codex-TUI sind lesbar und bedienbar
- [ ] Tab-Wechsel verliert keine Ausgabe
- [ ] Fenstergröße ändern → Terminal passt sich an

## Log
- 2026-10-09 13:55 claude: angelegt
