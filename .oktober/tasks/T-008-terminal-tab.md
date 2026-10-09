---
id: T-008
title: Terminal-Tab mit xterm.js
goal: G-2
owner: claude
lane: visual
status: done
priority: P2
grants: [ui/components/terminal-view.mjs, styles/terminal.css, ui/dev/terminal.html, ui/dev/terminal.mjs]
depends_on: [T-004, T-007]
---
## Ziel
`ui/components/terminal-view.mjs`: xterm.js 6 + addon-fit im Tab „Terminal“ jedes Agenten-Panels, Farben schwarz-weiß aus den Tokens, Puffer beim Tab-Wechsel erhalten (`session:buffer` laden), Größe an `session:resize` melden. xterm wird aus `node_modules` lokal geladen, kein CDN.

## Akzeptanz
- [x] Claude- und Codex-TUI sind lesbar und bedienbar
- [x] Tab-Wechsel verliert keine Ausgabe
- [x] Fenstergröße ändern → Terminal passt sich an

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 15:26 claude: übernommen (Owner: „du kannst auch Codex und Sonnet helfen“, D-017). Eigenständiges Modul, Codex hängt es in app.mjs ein.
- 2026-10-09 15:40 claude: Modul fertig: `ui/components/terminal-view.mjs` (`createTerminalView(agent, api)` → attach/setVisible/update/focus/dispose), `styles/terminal.css` (importiert xterm.css). Geprüft im echten Fenster mit Fixture-Agenten: Tippen → PTY (Umlaute), Puffer-Wiederherstellung, Neustart ersetzt den Bildschirm, Größenanpassung, keine Konsolenfehler. Wartet auf Einbindung durch Codex.
- 2026-10-09 15:55 claude: Codex-BUG behoben (efe2eb0): Eingabefilter statt disableStdin, graue ANSI-Palette, Identität Projekt+Sitzung, Snapshot-Cursor (D-018), xterm sofort bei attach. Echter Claude im App-Terminal: Vertrauensfrage, Kickoff, Composer-Nachricht beantwortet.

- 2026-10-09 17:32 codex: review → done im vom Owner übertragenen Boss-Abschluss (D-020). Implementierung, Screenshots, Reduced Motion, echte ConPTY-Integration und installierte UI-Abnahme geprüft. T-016: Modell/Aufwand nach App-Neustart erhalten; Neustart verwendet die gespeicherten Werte.
