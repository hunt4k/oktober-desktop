---
id: T-002
title: Nachrichtenbus msg/inbox/done/wait
goal: G-1
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: [T-001]
---
## Ziel
bus.mjs nach OKTOBER.md §5 und dem Kopfkommentar der Datei. wait pollt alle 2 s, Exit 2 bei Timeout.

## Akzeptanz
- [x] Dateiname und Front Matter exakt wie §5
- [x] inbox: ungelesen, P1 zuerst, dann älteste zuerst
- [x] done verschiebt nach done/
- [x] wait kehrt < 5 s nach neuer Nachricht zurück
- [x] tests/bus.test.mjs (T-011) grün

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:12 claude: review – gebaut, Smoke-Test ok (wait ~2 s), wartet auf Tests T-011
- 2026-10-06 17:35 claude: done – 14/14 Tests grün (T-011), Archiv-BUG behoben
