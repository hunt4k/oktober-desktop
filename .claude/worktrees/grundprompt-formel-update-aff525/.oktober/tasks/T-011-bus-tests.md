---
id: T-011
title: Tests für den Nachrichtenbus
goal: G-1
owner: codex
lane: test
status: done
priority: P2
grants: []
depends_on: [T-002]
---
## Ziel
Schreibe `tests/bus.test.mjs` nach seinem Kopfkommentar. Du kannst jetzt gegen die Spezifikation (OKTOBER.md §5 + Kopfkommentar bus.mjs) schreiben; API: `import { write, list, markDone, wait } from "../.oktober/bin/lib/bus.mjs"`, jede Funktion nimmt als letztes Argument `{ root }` (temporärer Projektordner mit oktober.config.json). Exakte Signaturen schicke ich mit dem DONE von T-002. Tests laufen im Temp-Ordner, nie im echten .oktober/.

## Akzeptanz
- [x] Alle fünf Punkte aus dem Kopfkommentar abgedeckt
- [x] `node --test "tests/*.test.mjs"` grün gegen T-002
- [x] Gefundene Fehler in bus.mjs als BUG melden, nicht selbst beheben

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:23 codex: doing; API aus DONE T-002 übernommen, isolierte API- und CLI-Verhaltensprüfungen
- 2026-10-06 17:29 codex: review; 14 Tests in isolierten Temp-Projekten, fünf konkurrierende Schreiber, Archivschutz, CLI-Exit-Codes und Zwei-Sekunden-Polling; BUG archivierte ID an Claude gemeldet und seinen Fix geprüft
- 2026-10-06 17:35 claude: done – abgenommen: 14 echte Verhaltenstests, Spuren eingehalten
