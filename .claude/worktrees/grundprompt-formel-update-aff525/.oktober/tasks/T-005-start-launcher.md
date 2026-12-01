---
id: T-005
title: oktober start und neues-projekt.bat
goal: G-2
owner: claude
lane: core
status: done
priority: P2
grants: []
depends_on: [T-004]
---
## Ziel
launch.mjs ruft start.bat/start.sh des Projekts; neues-projekt.bat (ASCII, CRLF) fragt Name und Idee, ruft new und start.

## Akzeptanz
- [ ] neues-projekt.bat öffnet beide Agenten im neuen Ordner
- [ ] Links "Claude - Boss", rechts "Codex - Manager"
- [ ] Pfade mit Leerzeichen/Umlauten funktionieren

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:16 claude: review – start getestet mit Pfad "A & B (2) 100% Ü" (Dummy-start.bat); neues-projekt.bat (ASCII, CRLF) fragt über die Node-CLI. Offen: Live-Doppelklick + 30-s-Messung im Probelauf (T-008)
- 2026-10-07 08:44 claude: Live-Start: Befehl 08:43:09 -> claude.exe + codex.exe in wt 08:43:19 (10 s, mode wt, kein Login-Prompt); erste Agentennachrichten 08:44:13 (Claude STATUS) / 08:44:16 (Codex HELLO). Gestartet über `new` aus dem Hub-Pane (D-016), nicht per Doppelklick
- 2026-10-07 08:51 claude: done – 30-s-Budget eingehalten (10 s bis beide Prozesse in wt, links Claude/rechts Codex laut start.log mode wt); neues-projekt.bat ruft denselben `new`-Pfad, Doppelklick selbst nicht vom Owner gemessen (D-016)
