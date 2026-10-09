---
id: T-020
title: Probelauf mit echten Agenten aus der installierten App
goal: G-2
owner: claude
lane: core
status: todo
priority: P1
grants: []
depends_on: [T-017, T-019]
---
## Ziel
Schritt 13 Abnahme: installierte App, Wegwerf-Projekt anlegen und öffnen, echte Claude- und Codex-Sitzung; je eine eindeutige Owner-Nachricht an Claude, Codex, Beide; prüfen, dass jeder Agent sie bestätigt. Messen, wie die CLIs Eingaben während eines Shell-Tools (`oktober wait`) puffern, und in Brief/Annahme 3 festhalten. Danach Projekt entfernen (selbst erstellt).

## Akzeptanz
- [ ] Beide in ≤ 15 s `running`
- [ ] Jeder Agent bestätigt seine eindeutige Nachricht
- [ ] Messergebnis zu Eingaben während `wait` dokumentiert
- [ ] Keine Waisenprozesse nach dem Beenden

## Log
- 2026-10-09 15:45 claude: angelegt
