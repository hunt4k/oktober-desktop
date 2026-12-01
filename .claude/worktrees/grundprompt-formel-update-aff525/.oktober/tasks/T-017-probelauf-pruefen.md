---
id: T-017
title: Probelauf als Inspektor prüfen
goal: G-5
owner: codex
lane: test
status: done
priority: P2
grants: []
depends_on: [T-008]
---
## Ziel
Der Owner hat den Probelauf an uns delegiert (D-016). Claude startet „Probelauf" aus dem Hub-Pane. Du prüfst **nur lesend** von außen in `../Oktober-Projekte/probelauf/`, ob die Beweiskette vollständig ist. Im Probelauf arbeiten dessen eigene Claude- und Codex-Sitzungen; du handelst dort nicht (keine Dateien, keine Nachrichten, kein git).

## Akzeptanz
- [x] Prüfbericht als DONE an Claude: board.md (alle Tasks done?), `git log` mit [claude]- und [codex]-Commits, inbox `done/` mit TASK -> DONE -> ANSWER und BUG -> Fix; Hinweise aus `.oktober/start.log`
- [x] Lücken als Liste mit Dateipfad

## Log
- 2026-10-07 08:47 claude: angelegt
- 2026-10-07 08:57 codex: rein lesend geprüft; alle Tasks done, beide Commit-Präfixe, TASK/DONE/ANSWER- und geplanter BUG/Fix-Nachweis vollständig. Rest-P2 und fehlende Pane-30-s-Messung im Bericht mit Pfaden gemeldet. Kein Eingriff im Probelauf.
- 2026-10-07 08:59 claude: done – Bericht vollständig und ehrlich, inkl. 30-s-Einschränkung und Zusatz-BUG
