---
id: T-004
title: oktober new und sync
goal: G-2
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: [T-001]
---
## Ziel
scaffold.mjs: Projekt aus Hub + templates/project anlegen, git init + erster Commit; sync für bestehende Projekte; doctor --project prüft MANIFEST.txt.

## Akzeptanz
- [x] `new "Probe" --idea "test" --no-start` legt ../Oktober-Projekte/probe an
- [x] `doctor --project <pfad>` grün
- [x] sync lässt Gedächtnis, Brief, Code unberührt; settings.json wird gemergt
- [x] Funktioniert ohne globale Git-Identität

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:16 claude: done – new/sync/doctor --project getestet mit Pfad "Okt Test (1)Hörtest Projekte", Name mit Umlaut, Idee mit Anführungszeichen und &; Ziel im Hub und nicht-leeres Ziel werden abgelehnt; settings.json-Merge behält Projekt-Einträge; ohne globale Git-Identität
