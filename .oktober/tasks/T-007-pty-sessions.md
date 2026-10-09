---
id: T-007
title: Kern: Claude und Codex als PTY-Sitzungen
goal: G-2
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: [T-001]
---
## Ziel
Schritt 4: `src/core/sessions.mjs`, `src/core/agents.mjs`. Startet `claude`/`codex` im Projektordner mit den Kickoff-Prompts aus den Launchern, Modell/Aufwand-Flags, PATH wie `paths.bat`; Ringpuffer, Resize, Exit, Neustart, Status (läuft/wartet/beendet).

## Akzeptanz
- [x] Beide CLIs laufen in einer PTY, Ausgabe kommt per `session:data` an
- [x] Eingabe per `session:write` erreicht die CLI
- [x] Beenden der App beendet beide Prozesse (kein Waisenprozess)

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:52 claude: doing
- 2026-10-09 15:25 claude: done. `src/core/{agents,sessions,settings,projects,approvals}.mjs`, `src/main/{controller,ipc,main}.mjs`, `preload.cjs` mit voller API v1. Live: harmloser Fixture-Prozess (cmd + Kind-ping): Prozessbaum per taskkill /T beendet (ping weg), Umlaute/Anführungszeichen kommen an, Doppelstart abgewiesen, Exit-Code im Status. Durch das echte Electron-Fenster mit Fake-Agenten (umbenanntes cmd.exe): öffnen → beide `running` in < 3 s, Pfad mit `& % '` und Umlaut. Sicherheitsnetz: synchrones taskkill bei Prozessende. Unit-Tests 8/8.
