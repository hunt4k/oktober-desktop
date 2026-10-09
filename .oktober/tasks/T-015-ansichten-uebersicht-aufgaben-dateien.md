---
id: T-015
title: Ansichten Übersicht, Aufgaben und Dateien
goal: G-1
owner: codex
lane: visual
status: todo
priority: P2
grants: []
depends_on: [T-004]
---
## Ziel
Schritt 9: *Übersicht* = Ziele mit Erfolgskriterium und Fortschritt je Ziel, letzte Entscheidungen. *Aufgaben* = Spalten Vorgeschlagen/Todo/In Arbeit/Review/Erledigt/Blockiert aus `tasks` (Owner-Glyphe, Priorität, letzter Log). *Dateien* = Brief, Master Prompt, Ziele, Entscheidungen, Board, Idee über `files.read(name)`, gerendert mit einem kleinen escapenden Markdown-Renderer in `ui/` (Überschriften, Listen, Code, Tabellen, Links nur als Text oder via `shell.openExternal` für https), Knopf „Im Explorer zeigen“ → `files.reveal(name)`. Leere Zustände ruhig formulieren.

## Akzeptanz
- [ ] Task-Status in einer Datei ändern → Aufgaben-Ansicht ändert sich in ≤ 3 s
- [ ] Markdown mit `<script>` im Text wird als Text angezeigt
- [ ] Alle drei Ansichten bei 1280×800 ohne horizontales Scrollen

## Log
- 2026-10-09 15:45 claude: angelegt
