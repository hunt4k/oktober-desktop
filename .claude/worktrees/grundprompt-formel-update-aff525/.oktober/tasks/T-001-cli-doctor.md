---
id: T-001
title: CLI-Gerüst und doctor
goal: G-1
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: []
---
## Ziel
oktober.mjs mit Argument-Parser, Root-Suche und Exit-Codes (0/1/2/3); config.mjs; doctor prüft node, git, claude, codex, wt (Pflicht) und ffmpeg (optional) mit Installationshinweis.

## Akzeptanz
- [x] `node .oktober/bin/oktober.mjs doctor` listet jedes Werkzeug OK/FEHLT mit Hinweis
- [x] Exit 1, wenn ein Pflichtwerkzeug fehlt, sonst 0
- [x] Unbekannter Befehl -> Hilfe, Exit 1

## Log
- 2026-10-06 17:08 claude: angelegt, doing
- 2026-10-06 17:12 claude: done – doctor exit 0 auf diesem Rechner (wt via where.exe, App-Alias)
