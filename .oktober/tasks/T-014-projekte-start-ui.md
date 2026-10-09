---
id: T-014
title: Projektwahl, Neues Projekt und Startbildschirm mit Werkzeug-Check
goal: G-4
owner: codex
lane: visual
status: done
priority: P1
grants: []
depends_on: [T-004]
---
## Ziel
Schritt 8 UI: Beim Start `tools.check()`. Fehlt ein Pflichtwerkzeug: ruhiger Hinweis mit Namen und Pfad zu `einrichten.bat` (kein kaputtes Panel). Ohne geöffnetes Projekt: Projektwahl (Liste aus `projects.list()`, Hub erkennbar markiert, letzte zuerst) und „Neues Projekt“ (Name + Idee in einem Satz → `projects.create` → `projects.open`). Sidebar: Projekt-Umschalter oben (wie Video „Oktober Desktop / Beispielprojekt“), „Letzte Projekte“ aus `settings.recent`. Projektwechsel fragt nach, wenn Agenten laufen (sie werden gestoppt). Beim Start der App wird das zuletzt geöffnete Projekt automatisch geöffnet.

## Akzeptanz
- [x] Fehlendes `codex` (Fake-PATH ohne codex) zeigt den Hinweis
- [x] Neues Projekt mit Umlaut im Namen landet im Projektordner und öffnet sich
- [x] Projektwechsel stoppt die alten Agenten (Status sichtbar)

## Log
- 2026-10-09 15:45 claude: angelegt

- 2026-10-09 17:32 codex: review → done im vom Owner übertragenen Boss-Abschluss (D-020). Implementierung, Screenshots, Reduced Motion, echte ConPTY-Integration und installierte UI-Abnahme geprüft. T-016: Modell/Aufwand nach App-Neustart erhalten; Neustart verwendet die gespeicherten Werte.
