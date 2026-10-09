---
id: T-020
title: Probelauf mit echten Agenten aus der installierten App
goal: G-2
owner: codex
lane: core
status: blocked
priority: P1
grants: []
depends_on: [T-017, T-019]
---
## Ziel
Schritt 13 Abnahme: installierte App, Wegwerf-Projekt anlegen und öffnen, echte Claude- und Codex-Sitzung; je eine eindeutige Owner-Nachricht an Claude, Codex, Beide; prüfen, dass jeder Agent sie bestätigt. Messen, wie die CLIs Eingaben während eines Shell-Tools (`oktober wait`) puffern, und in Brief/Annahme 3 festhalten. Danach Projekt entfernen (selbst erstellt).

## Akzeptanz
- [x] Beide in ≤ 15 s `running`
- [ ] Jeder Agent bestätigt seine eindeutige Nachricht
- [ ] Messergebnis zu Eingaben während `wait` dokumentiert
- [x] Keine Waisenprozesse nach dem Beenden

## Log
- 2026-10-09 15:45 claude: angelegt

- 2026-10-09 17:32 codex: Abschluss vom Owner übernommen (D-020); finale Installation, Hub-Probelauf und CLI-Messung laufen.


- 2026-10-09 17:39 codex: Codex-Antwort und Nachricht während tatsächlichem Wait bestätigt (PID 2468); Codex 20292 und Wait nach Beenden verschwunden. Claude startet, Kontolimit bis 18:30 verhindert frische Quittierung/Wait-Messung. Diese zwei Nachweise bleiben offen; keine neue Funktion fehlt. Frühere Claude-Antwort ist in T-008/efe2eb0 dokumentiert.
