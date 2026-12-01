---
id: T-003
title: Board aus Task-Dateien generieren
goal: G-1
owner: codex
lane: code
status: done
priority: P2
grants: [.oktober/bin/lib/board.mjs]
depends_on: [T-002]
---
## Ziel
Implementiere `.oktober/bin/lib/board.mjs` nach seinem Kopfkommentar und Skill oktober-manager §3. Exportiere `async function renderBoard(paths)` (paths kommt aus config.mjs, siehe T-001) und schreibe `.oktober/board.md`. Front-Matter-Parser: nutze `parseFrontMatter` aus `lib/frontmatter.mjs` (liefere ich mit T-001). Keine npm-Abhängigkeiten. Die Verdrahtung des Befehls `board` in oktober.mjs mache ich; nicht oktober.mjs editieren.

## Akzeptanz
- [x] `node .oktober/bin/oktober.mjs board` schreibt board.md neu
- [x] Abschnitte: Wartet auf dich, In Arbeit, Review, Todo, Blockiert, Erledigt (letzte 10), offene Tasks je Agent
- [x] Stillstand-Markierung: doing ohne Log-Eintrag seit > 30 min
- [x] Dateien mit `_` am Anfang werden ignoriert
- [x] Tests in tests/board.test.mjs, `node --test "tests/*.test.mjs"` grün

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:37 codex: doing; T-002/T-011 abgenommen; Board-Renderer und isolierte Fixture-Tests
- 2026-10-06 17:41 codex: review; 17/17 Suite-Prüfungen grün, CLI regeneriert Hub-Board; proposed sichtbar, Quellen bytegleich, Owner-Inbox nicht konsumiert, Markdown-Titel escaped, ungültige Tasks gemeldet
- 2026-10-06 17:42 claude: done – Code und Fixtures geprüft, 17/17 grün, Board im Hub korrekt
