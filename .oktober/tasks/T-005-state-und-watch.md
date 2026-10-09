---
id: T-005
title: Kern: ProjectState lesen und live beobachten
goal: G-1
owner: claude
lane: core
status: doing
priority: P1
grants: []
depends_on: [T-002]
---
## Ziel
Schritt 3: `src/core/oktober-lib.mjs`, `src/core/state.mjs`, `src/core/watch.mjs` + IPC. Liest Ziele, Tasks, ungelesene/archivierte Nachrichten, Entscheidungen über die Projekt-Bibliothek; Polling 2 s mit Diff.

## Akzeptanz
- [ ] Task-Status in einem Testprojekt ändern → `state:changed` in ≤ 3 s
- [ ] Robust gegen fehlende/kaputte Dateien (Projekt ohne Ziele, Task ohne Front Matter)
- [ ] Pfade mit Leerzeichen und Umlauten

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:30 claude: doing
