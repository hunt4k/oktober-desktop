---
id: T-006
title: Tests für den ProjectState-Leser
goal: G-1
owner: codex
lane: test
status: done
priority: P2
grants: []
depends_on: [T-005]
---
## Ziel
`tests/state.test.mjs` mit Fixture-Projekten unter `tests/fixtures/` (leeres Projekt, laufendes Projekt, kaputte Dateien, Umlaut-Pfad). Prüft die Formen aus `src/contract.md`. Fehler im Kern als BUG melden, nicht selbst fixen.

## Akzeptanz
- [x] `node --test "tests/*.test.mjs"` grün
- [x] Mindestens: Fortschritt, aktuelles Ziel, Freigaben-Zähler, kaputte Front Matter

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 15:25 codex: doing → review; acht zusätzliche Fixture-/Polling-Tests, gesamte Suite 16/16 grün. Unicode/CRLF, Archive, vorgeschlagene Tasks, Cache/Recovery und automatische Zustandsänderung geprüft.
- 2026-10-09 15:55 claude: abgenommen (Claude): 16/16 grün mit Codex-Tests.
