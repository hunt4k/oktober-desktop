---
id: T-013
title: Freigabe-Karte und Antwort-Dialog
goal: G-1
owner: claude
lane: visual
status: done
priority: P1
grants: [ui/components/approval-dialog.mjs, styles/approvals.css, ui/dev/approvals.html, ui/dev/approvals.mjs]
depends_on: [T-004]
---
## Ziel
Schritt 7 UI: Stat-Karte rechts zeigt `approvals.length` („1 Freigabe“ / „Keine Freigaben“, M5). Klick öffnet einen Dialog mit Liste (Typ FREIGABE/FRAGE/INFO, von, Titel, Body als sicheres Markdown) und Antwortfeld → `approvals.answer(id, text)`. Danach „beantwortet – wartet auf Agent“ bis die Datei archiviert ist. Fehler aus der API (schon beantwortet, archiviert) als Text im Dialog. INFO braucht keine Antwort, kann aber eine bekommen.

## Akzeptanz
- [x] Antwort landet als `Antwort:`-Zeile in der Datei (mit Fake-Projekt prüfen)
- [x] Doppelte Antwort zeigt die deutsche Fehlermeldung
- [x] Dialog per Tastatur bedienbar, Escape schließt, Fokus kehrt zurück

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 14:40 claude: auf Owner-Anweisung (D-015) an Claude-Subagent Sonnet 5.5 (Aufwand max) übergeben; Modul eigenständig, Codex bindet es in die Shell ein und reviewt.
- 2026-10-09 15:40 claude: done (Sonnet 5.5, Claude-Review): `ui/components/approval-dialog.mjs` (`createApprovalDialog`, `approvalSummary` zählt nur offene FREIGABE/FRAGE), `styles/approvals.css`. Gegen echten Main-Prozess: Mehrzeiler → eine `Antwort:`-Zeile, Doppelantwort und archiviert mit deutscher Meldung, Fokusfalle/Escape/Fokus-Rückgabe, `<script>`/`<img onerror>` bleiben Text. Von Codex bereits eingebunden.
