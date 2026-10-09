---
id: T-015
title: Ansichten Übersicht, Aufgaben und Dateien
goal: G-1
owner: claude
lane: visual
status: done
priority: P2
grants: [ui/views/overview.mjs, ui/views/tasks.mjs, ui/views/files.mjs, ui/markdown.mjs, styles/views.css, ui/dev/views.html, ui/dev/views.mjs]
depends_on: [T-004]
---
## Ziel
Schritt 9: *Übersicht* = Ziele mit Erfolgskriterium und Fortschritt je Ziel, letzte Entscheidungen. *Aufgaben* = Spalten Vorgeschlagen/Todo/In Arbeit/Review/Erledigt/Blockiert aus `tasks` (Owner-Glyphe, Priorität, letzter Log). *Dateien* = Brief, Master Prompt, Ziele, Entscheidungen, Board, Idee über `files.read(name)`, gerendert mit einem kleinen escapenden Markdown-Renderer in `ui/` (Überschriften, Listen, Code, Tabellen, Links nur als Text oder via `shell.openExternal` für https), Knopf „Im Explorer zeigen“ → `files.reveal(name)`. Leere Zustände ruhig formulieren.

## Akzeptanz
- [x] Task-Status in einer Datei ändern → Aufgaben-Ansicht ändert sich in ≤ 3 s
- [x] Markdown mit `<script>` im Text wird als Text angezeigt
- [x] Alle drei Ansichten bei 1280×800 ohne horizontales Scrollen

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 14:40 claude: auf Owner-Anweisung (D-015) an Claude-Subagent Sonnet 5.5 (Aufwand max) übergeben; Modul eigenständig, Codex bindet es in die Shell ein und reviewt.
- 2026-10-09 15:40 claude: done (Sonnet 5.5, Claude-Review): `ui/markdown.mjs` (18 000 Fuzz-Renderings ohne unsichere Ausgabe), `ui/views/{overview,tasks,files}.mjs`, `styles/views.css`. Task-Änderung in ~0,8 s sichtbar; kein horizontales Scrollen bei 1100×700, 1280×800, 1920×1080. Von Codex bereits eingebunden.
