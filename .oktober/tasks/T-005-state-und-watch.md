---
id: T-005
title: Kern: ProjectState lesen und live beobachten
goal: G-1
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: [T-002]
---
## Ziel
Schritt 3: `src/core/oktober-lib.mjs`, `src/core/state.mjs`, `src/core/watch.mjs` + IPC. Liest Ziele, Tasks, ungelesene/archivierte Nachrichten, Entscheidungen über die Projekt-Bibliothek; Polling 2 s mit Diff.

## Akzeptanz
- [x] Task-Status in einem Testprojekt ändern → `state:changed` in ≤ 3 s
- [x] Robust gegen fehlende/kaputte Dateien (Projekt ohne Ziele, Task ohne Front Matter)
- [x] Pfade mit Leerzeichen und Umlauten

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:30 claude: doing
- 2026-10-09 14:50 claude: done. `src/core/state.mjs` (Leser mit mtime-Cache, liest nur Daten über `src/vendor/oktober-lib`), `src/core/activity.mjs` (Feed pro Panel, schon Schritt 6), `src/core/watch.mjs` (2 s, voller Snapshot). Geprüft an diesem Projekt, probelauf und Hub (20–60 ms kalt, 2–3 ms warm) und an Kopie mit Umlaut-Pfad: Statuswechsel nach 34–129 ms bei 200-ms-Takt; halb geschriebene Datei behält letzten Stand, Fehler erst nach Frist. IPC-Anbindung kommt mit T-007/T-009 gebündelt, damit die UI erst umschaltet, wenn der Kern komplett ist.
