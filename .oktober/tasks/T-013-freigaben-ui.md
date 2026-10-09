---
id: T-013
title: Freigabe-Karte und Antwort-Dialog
goal: G-1
owner: codex
lane: visual
status: todo
priority: P1
grants: []
depends_on: [T-004]
---
## Ziel
Schritt 7 UI: Stat-Karte rechts zeigt `approvals.length` („1 Freigabe“ / „Keine Freigaben“, M5). Klick öffnet einen Dialog mit Liste (Typ FREIGABE/FRAGE/INFO, von, Titel, Body als sicheres Markdown) und Antwortfeld → `approvals.answer(id, text)`. Danach „beantwortet – wartet auf Agent“ bis die Datei archiviert ist. Fehler aus der API (schon beantwortet, archiviert) als Text im Dialog. INFO braucht keine Antwort, kann aber eine bekommen.

## Akzeptanz
- [ ] Antwort landet als `Antwort:`-Zeile in der Datei (mit Fake-Projekt prüfen)
- [ ] Doppelte Antwort zeigt die deutsche Fehlermeldung
- [ ] Dialog per Tastatur bedienbar, Escape schließt, Fokus kehrt zurück

## Log
- 2026-10-09 15:45 claude: angelegt
